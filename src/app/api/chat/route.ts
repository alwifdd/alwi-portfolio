import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { alwiKnowledge } from "@/data/alwiKnowledge";
import { getFullLiveWebsiteKnowledge } from "@/sanity/lib/aiWebsiteContext";

const groqApiKey = process.env.GROQ_API_KEY;

type ChatHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

interface StructuredAiOutput {
  reply: string;
  suggestions: string[];
}

const OUTPUT_SCHEMA_INSTRUCTION = `
========================
RESPONSE FORMAT (STRICT JSON OBJECT)
========================
Always respond with a valid JSON object matching this exact shape:
{
  "reply": "Your concise, natural, helpful answer in the user's language (no ** markdown bold, no # headers).",
  "suggestions": [
    "Short follow-up question 1 (max 5 words)",
    "Short follow-up question 2 (max 5 words)",
    "Short follow-up question 3 (max 5 words)"
  ]
}

Rules for "suggestions":
- Provide 2 or 3 natural next questions a visitor might want to click right after reading your reply (written in the SAME language as "reply", from the visitor's perspective, e.g. "What did he test at Jatelindo?" or "Ceritain soal SplitYuk dong").
- Never repeat a question the user already asked in the conversation.
`;

function cleanReplyText(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/\*\*/g, "")
    .replace(/^#{1,4}\s+/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseStructuredOutput(rawContent: string): StructuredAiOutput {
  const stripped = rawContent
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();

  // Try direct JSON parse or extracting first {...} JSON block
  const candidates = [stripped];
  const firstBrace = stripped.indexOf("{");
  const lastBrace = stripped.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(stripped.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as {
        reply?: unknown;
        suggestions?: unknown;
      };
      if (typeof parsed.reply === "string" && parsed.reply.trim()) {
        const suggestions = Array.isArray(parsed.suggestions)
          ? parsed.suggestions
              .filter(
                (s): s is string =>
                  typeof s === "string" &&
                  s.trim().length > 0 &&
                  s.trim().length <= 60,
              )
              .map((s) => s.trim())
              .slice(0, 3)
          : [];

        return {
          reply: cleanReplyText(parsed.reply),
          suggestions,
        };
      }
    } catch {
      // Fallback below
    }
  }

  return {
    reply: cleanReplyText(stripped),
    suggestions: [],
  };
}

// Free high-intelligence Groq LPU model chain with automatic failover (0 cost, sub-second speed)
const FREE_GROQ_MODELS: Array<{
  model: string;
  useReasoningEffort?: boolean;
}> = [
  { model: "openai/gpt-oss-120b", useReasoningEffort: true },
  { model: "qwen/qwen3.8-27b", useReasoningEffort: false },
  { model: "openai/gpt-oss-20b", useReasoningEffort: true },
];

export async function POST(request: Request) {
  try {
    if (!groqApiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 },
      );
    }

    // Keep last 8 turns so multi-turn follow-ups ("what about the second one?", "kalau di Kimia Farma?") stay sharp & fast
    const history: ChatHistoryItem[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (item: unknown): item is ChatHistoryItem =>
              typeof item === "object" &&
              item !== null &&
              "role" in item &&
              "content" in item &&
              (item.role === "user" || item.role === "assistant") &&
              typeof item.content === "string",
          )
          .slice(-8)
      : [];

    const liveWebsiteSnapshot = await getFullLiveWebsiteKnowledge();

    const systemPrompt = [
      alwiKnowledge,
      OUTPUT_SCHEMA_INSTRUCTION,
      liveWebsiteSnapshot,
    ]
      .filter(Boolean)
      .join("\n\n");

    const groq = new Groq({ apiKey: groqApiKey });

    const messages = [
      {
        role: "system" as const,
        content: systemPrompt,
      },
      ...history,
      {
        role: "user" as const,
        content: message,
      },
    ];

    let lastError: unknown = null;

    for (const candidate of FREE_GROQ_MODELS) {
      try {
        const completion = await groq.chat.completions.create({
          model: candidate.model,
          messages,
          stream: false,
          temperature: 0.42,
          max_completion_tokens: 720,
          response_format: { type: "json_object" },
          ...(candidate.useReasoningEffort
            ? { reasoning_effort: "low" as const }
            : {}),
        });
        const rawReply = completion.choices[0]?.message?.content?.trim();

        if (rawReply) {
          const parsed = parseStructuredOutput(rawReply);
          if (parsed.reply) {
            return NextResponse.json({
              reply: parsed.reply,
              suggestions: parsed.suggestions,
              model: candidate.model,
            });
          }
        }
      } catch (err) {
        console.warn(
          `[Alwi AI] Model ${candidate.model} failed, trying next free fallback:`,
          err instanceof Error ? err.message : err,
        );
        lastError = err;
      }
    }

    throw lastError || new Error("All free AI models failed to respond.");
  } catch (error) {
    console.error("Alwi AI API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unknown AI service error.",
      },
      { status: 500 },
    );
  }
}
