"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "./AIChatWidget.module.css";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  suggestions?: string[];
};

const shortcuts = [
  {
    label: "💼 Experience",
    prompt: "Tell me briefly about Alwi's key experience.",
  },
  {
    label: "🚀 Projects",
    prompt: "What are Alwi's featured projects?",
  },
  {
    label: "🛠️ QA & Skills",
    prompt: "What are Alwi's core QA and technical skills?",
  },
  {
    label: "📄 CV & Contact",
    prompt: "How can I download Alwi's CV or contact him?",
  },
  {
    label: "🏆 Achievements",
    prompt: "What are Alwi's notable achievements?",
  },
];

function formatLinkLabel(href: string): string {
  if (href.startsWith("mailto:")) {
    return href.replace("mailto:", "");
  }
  try {
    const u = new URL(href, "https://alwifuad.vercel.app");
    if (u.hostname === "alwifuad.vercel.app") {
      if (u.pathname === "/cv") return "Download CV (PDF) ↗";
      if (u.pathname === "/projects") return "All Projects ↗";
      if (u.pathname === "/certificates") return "Certificate Archive ↗";
      if (u.pathname.startsWith("/projects/")) {
        return `Case Study (${u.pathname.replace("/projects/", "")}) ↗`;
      }
      return `${u.pathname || "/"} ↗`;
    }
    return `${u.hostname.replace(/^www\./, "")}${
      u.pathname && u.pathname !== "/" ? u.pathname : ""
    }`;
  } catch {
    return href;
  }
}

function renderInlineTokens(text: string, keyPrefix: string) {
  const tokenRegex =
    /(https?:\/\/[^\s)]+|mailto:[^\s)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|(?<=\s|^)\/(?:cv|projects(?:\/[a-z0-9-]+)?|certificates)\b)/gi;

  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (/^https?:\/\//i.test(part)) {
      const cleanUrl = part.replace(/[.,!?;:]+$/, "");
      const trailing = part.slice(cleanUrl.length);
      const isSameSiteCv =
        cleanUrl === "https://alwifuad.vercel.app/cv" ||
        cleanUrl.endsWith("/cv");
      const isSameSitePath = cleanUrl.startsWith("https://alwifuad.vercel.app/");

      const href = isSameSitePath
        ? cleanUrl.replace("https://alwifuad.vercel.app", "")
        : cleanUrl;

      return (
        <React.Fragment key={`${keyPrefix}-${idx}`}>
          <a
            href={href}
            target={isSameSitePath || isSameSiteCv ? undefined : "_blank"}
            rel={
              isSameSitePath || isSameSiteCv ? undefined : "noopener noreferrer"
            }
            className={styles.messageLink}
          >
            {formatLinkLabel(cleanUrl)}
          </a>
          {trailing}
        </React.Fragment>
      );
    }

    if (/^\/(?:cv|projects|certificates)/i.test(part)) {
      const cleanPath = part.replace(/[.,!?;:]+$/, "");
      const trailing = part.slice(cleanPath.length);
      return (
        <React.Fragment key={`${keyPrefix}-${idx}`}>
          <a href={cleanPath} className={styles.messageLink}>
            {formatLinkLabel(`https://alwifuad.vercel.app${cleanPath}`)}
          </a>
          {trailing}
        </React.Fragment>
      );
    }

    if (
      /^mailto:/i.test(part) ||
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)
    ) {
      const cleanMail = part.replace(/^mailto:/i, "").replace(/[.,!?;:]+$/, "");
      const trailing = part
        .replace(/^mailto:/i, "")
        .slice(cleanMail.length);
      return (
        <React.Fragment key={`${keyPrefix}-${idx}`}>
          <a href={`mailto:${cleanMail}`} className={styles.messageLink}>
            {cleanMail}
          </a>
          {trailing}
        </React.Fragment>
      );
    }

    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function renderMessageContent(content: string) {
  const cleaned = content.replace(/\*\*/g, "").trim();
  const rawLines = cleaned.split(/\r?\n/);

  const blocks: Array<
    | { type: "p"; text: string }
    | { type: "ul"; items: string[] }
  > = [];

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (!line) continue;

    const bulletMatch = line.match(/^[-•*]\s+(.+)$/);
    if (bulletMatch) {
      const last = blocks[blocks.length - 1];
      if (last && last.type === "ul") {
        last.items.push(bulletMatch[1]);
      } else {
        blocks.push({ type: "ul", items: [bulletMatch[1]] });
      }
    } else {
      blocks.push({ type: "p", text: line });
    }
  }

  return blocks.map((block, idx) => {
    if (block.type === "ul") {
      return (
        <ul key={`ul-${idx}`} className={styles.bulletList}>
          {block.items.map((item, itemIdx) => (
            <li key={`li-${idx}-${itemIdx}`}>
              {renderInlineTokens(item, `li-${idx}-${itemIdx}`)}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p key={`p-${idx}`}>{renderInlineTokens(block.text, `p-${idx}`)}</p>
    );
  });
}

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const compactRef = useRef(false);

  // Full welcoming character ONLY in Hero; morphs ONCE into a calm, still mini button after scrolling down (desktop & mobile)
  useEffect(() => {
    let rafId = 0;

    const syncCompactMode = () => {
      rafId = 0;
      const y = window.scrollY;
      // Hysteresis band (140px..220px) prevents any back-and-forth toggling near threshold
      const nextCompact = compactRef.current ? y > 140 : y > 220;

      if (nextCompact !== compactRef.current) {
        compactRef.current = nextCompact;
        setIsCompact(nextCompact);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncCompactMode);
      }
    };

    syncCompactMode();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  const sendMessage = async (message: string) => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmedMessage,
    };

    const previousMessages = messages.map(({ role, content }) => ({
      role,
      content,
    }));

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmedMessage,
          history: previousMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Something went wrong.");
      }

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content:
          data?.reply || "Sorry, I couldn't generate a response right now.",
        suggestions: Array.isArray(data?.suggestions)
          ? data.suggestions
          : undefined,
      };

      setMessages((current) => [...current, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);

      const errorMessage: ChatMessage = {
        role: "assistant",
        content:
          "Sorry, something went wrong while connecting to Alwi AI. Please try again in a moment.",
      };

      setMessages((current) => [...current, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleShortcut = (prompt: string) => {
    sendMessage(prompt);
  };

  const handleReset = () => {
    if (isLoading) return;
    setMessages([]);
    setInput("");
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  // Find latest assistant message index for contextual follow-up chips
  let lastAssistantIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "assistant") {
      lastAssistantIndex = i;
      break;
    }
  }

  return (
    <div
      className={`${styles.wrapper} ${isOpen ? styles.isOpen : ""} ${
        isCompact && !isOpen ? styles.isCompact : ""
      }`}
    >
      {/* CHAT PANEL */}
      <div className={styles.chatPanel} aria-hidden={!isOpen}>
        {/* HEADER */}
        <div className={styles.chatHeader}>
          <div className={styles.profile}>
            <div className={styles.profileAvatar}>
              <Image src="/ai/alwi-chat.png" alt="Alwi" fill sizes="44px" />
            </div>

            <div className={styles.profileInfo}>
              <span className={styles.profileName}>Alwi AI</span>

              <span className={styles.profileStatus}>
                <span className={styles.statusDot} />
                Synced with live portfolio
              </span>
            </div>
          </div>

          <div className={styles.headerActions}>
            {messages.length > 0 && (
              <button
                type="button"
                className={styles.resetButton}
                onClick={handleReset}
                disabled={isLoading}
                title="Start new chat"
                aria-label="Reset conversation"
              >
                Reset
              </button>
            )}

            <button
              type="button"
              className={styles.closeButton}
              onClick={handleClose}
              aria-label="Close chat"
            >
              ×
            </button>
          </div>
        </div>

        {/* CHAT CONTENT */}
        <div className={styles.chatContent}>
          {/* WELCOME MESSAGE */}
          <div className={`${styles.chatMessage} ${styles.aiMessage}`}>
            <div className={styles.smallAvatar}>
              <Image src="/ai/alwi-chat.png" alt="Alwi AI" fill sizes="28px" />
            </div>

            <div className={styles.messageGroup}>
              <div className={styles.bubble}>
                <p>Hey! 👋 I&apos;m Alwi AI.</p>
                <p>
                  Ask me anything about Alwi&apos;s QA work, projects, skills,
                  or experience — in English or Bahasa Indonesia!
                </p>
              </div>
            </div>
          </div>

          {/* INITIAL SHORTCUTS */}
          {messages.length === 0 && !isLoading && (
            <div className={styles.shortcutSection}>
              <span className={styles.shortcutTitle}>Quick topics</span>

              <div className={styles.shortcuts}>
                {shortcuts.map((shortcut) => (
                  <button
                    key={shortcut.label}
                    type="button"
                    className={styles.shortcut}
                    onClick={() => handleShortcut(shortcut.prompt)}
                  >
                    {shortcut.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CONVERSATION */}
          {messages.map((message, index) => {
            const showFollowUps =
              !isLoading &&
              index === lastAssistantIndex &&
              Array.isArray(message.suggestions) &&
              message.suggestions.length > 0;

            return (
              <React.Fragment key={`${message.role}-${index}`}>
                <div
                  className={`${styles.chatMessage} ${
                    message.role === "user"
                      ? styles.userMessage
                      : styles.aiMessage
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className={styles.smallAvatar}>
                      <Image
                        src="/ai/alwi-chat.png"
                        alt="Alwi AI"
                        fill
                        sizes="28px"
                      />
                    </div>
                  )}

                  <div className={styles.messageGroup}>
                    <div className={styles.bubble}>
                      {renderMessageContent(message.content)}
                    </div>
                  </div>
                </div>

                {showFollowUps && (
                  <div className={styles.followUpRow}>
                    {message.suggestions!.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className={styles.followUpChip}
                        onClick={() => handleShortcut(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {/* TYPING INDICATOR */}
          {isLoading && (
            <div className={`${styles.chatMessage} ${styles.aiMessage}`}>
              <div className={styles.smallAvatar}>
                <Image
                  src="/ai/alwi-chat.png"
                  alt="Alwi AI"
                  fill
                  sizes="28px"
                />
              </div>

              <div className={`${styles.bubble} ${styles.typingBubble}`}>
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT */}
        <form className={styles.inputArea} onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask in English or Bahasa Indonesia..."
            aria-label="Ask Alwi AI anything"
            disabled={isLoading}
          />

          <button
            type="submit"
            className={styles.sendButton}
            aria-label="Send message"
            disabled={!input.trim() || isLoading}
          >
            ↑
          </button>
        </form>
      </div>

      {/* FLOATING BUTTON (Full greeting in Hero -> Calm mini circular dock button on scroll) */}
      {!isOpen && (
        <button
          type="button"
          className={`${styles.chatButton} ${
            isCompact ? styles.chatButtonCompact : ""
          }`}
          onClick={() => setIsOpen(true)}
          aria-label="Ask Alwi AI assistant"
        >
          <span className={styles.message}>
            {isCompact ? "Ask Alwi AI" : "Let’s talk"}
          </span>

          <div className={styles.avatar}>
            <Image
              src="/ai/alwi-wave.png"
              alt="Alwi AI"
              fill
              sizes="88px"
              priority
              className={styles.avatarWaveImg}
            />
            <Image
              src="/ai/alwi-chat.png"
              alt=""
              fill
              sizes="50px"
              className={styles.avatarCalmImg}
            />
            <span className={styles.compactDot} aria-hidden="true" />
          </div>
        </button>
      )}
    </div>
  );
}
