import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { alwiKnowledge } from "@/data/alwiKnowledge";
import { client } from "@/sanity/lib/client";
import { allProjectsQuery, experiencesQuery } from "@/sanity/lib/queries";
import {
  getCertificateCollections,
  getEducationAndAchievements,
  getSiteSettings,
} from "@/sanity/lib/portfolioData";

const apiKey = process.env.GROQ_API_KEY;

type ChatHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

async function buildLiveCmsContext(): Promise<string> {
  try {
    const [settings, projects, experiences, eduAndAch, certCollections] =
      await Promise.all([
        getSiteSettings(),
        client.fetch<
          Array<{
            title: string;
            shortDescription?: string;
            role?: string;
            technologies?: string[];
          }>
        >(allProjectsQuery, {}, { next: { revalidate: 120 } }),
        client.fetch<
          Array<{
            companyName: string;
            title: string;
            description?: string[];
          }>
        >(experiencesQuery, {}, { next: { revalidate: 120 } }),
        getEducationAndAchievements(),
        getCertificateCollections(),
      ]);

    const lines: string[] = [
      "\n========================",
      "DATA CMS TERBARU (LIVE SYNC)",
      "========================",
    ];

    if (settings.availabilityText) {
      lines.push(`Status saat ini: ${settings.availabilityText}`);
    }

    if (settings.aiExtraKnowledge) {
      lines.push(`Catatan tambahan dari CMS:\n${settings.aiExtraKnowledge}`);
    }

    if (projects.length > 0) {
      lines.push("\nDaftar Project aktif di Portfolio:");
      for (const p of projects) {
        lines.push(
          `- ${p.title}${p.role ? ` (Peran: ${p.role})` : ""}: ${p.shortDescription || ""}${
            p.technologies?.length ? ` [Tech: ${p.technologies.join(", ")}]` : ""
          }`,
        );
      }
    }

    if (experiences.length > 0) {
      lines.push("\nDaftar Experience aktif di Portfolio:");
      for (const e of experiences) {
        lines.push(
          `- ${e.title} di ${e.companyName}: ${(e.description ?? []).join(" ")}`,
        );
      }
    }

    if (eduAndAch.achievements.length > 0) {
      lines.push("\nPencapaian & Milestones:");
      for (const a of eduAndAch.achievements) {
        lines.push(
          `- ${a.title} (${a.organization}${a.badge ? ` — ${a.badge}` : ""})`,
        );
      }
    }

    if (certCollections.length > 0) {
      const summary = certCollections
        .map((c) => `${c.title} (${c.certificates.length} sertifikat)`)
        .join(", ");
      lines.push(`\nKoleksi Sertifikat di Portfolio: ${summary}.`);
    }

    return lines.join("\n");
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  try {
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing." },
        { status: 500 },
      );
    }

    const body = await request.json();

    const message = body?.message;
    const history: ChatHistoryItem[] = Array.isArray(body?.history)
      ? body.history.filter(
          (item: unknown): item is ChatHistoryItem =>
            typeof item === "object" &&
            item !== null &&
            "role" in item &&
            "content" in item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.content === "string",
        )
      : [];

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 },
      );
    }

    const liveCmsContext = await buildLiveCmsContext();

    const groq = new Groq({
      apiKey,
    });

    const messages = [
      {
        role: "system" as const,
        content: `${alwiKnowledge}\n${liveCmsContext}`,
      },
      ...history,
      {
        role: "user" as const,
        content: message,
      },
    ];

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages,
    });

    const rawReply =
      completion.choices[0]?.message?.content ??
      "Maaf, saya belum bisa memberikan jawaban saat ini.";

    const reply = rawReply.replace(/\*\*/g, "").trim();

    return NextResponse.json({
      reply,
    });
  } catch (error) {
    console.error("Groq API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unknown Groq API error.",
      },
      { status: 500 },
    );
  }
}
