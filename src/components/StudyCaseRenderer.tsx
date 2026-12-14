import Image from "next/image";
import {
  PortableText,
  type PortableTextComponents,
} from "@portabletext/react";
import type { PortableTextBlock, TypedObject } from "@portabletext/types";

import { urlFor } from "@/sanity/lib/image";
import styles from "../styles/StudyCaseRenderer.module.css";

/* ================================================= */
/* TYPES                                             */
/* ================================================= */

interface SectionTitleBlock extends TypedObject {
  _type: "sectionTitle";
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

interface StudyCaseImageBlock extends TypedObject {
  _type: "studyCaseImage";
  image?: unknown;
  alt?: string;
  caption?: string;
  layout?: "content" | "wide" | "full";
  borderRadius?: boolean;
}

interface StatsBlock extends TypedObject {
  _type: "statsBlock";
  title?: string;
  items?: {
    _key?: string;
    value?: string;
    label?: string;
  }[];
}

interface CardGridBlock extends TypedObject {
  _type: "cardGrid";
  title?: string;
  columns?: number;
  cards?: {
    _key?: string;
    title?: string;
    description?: string;
    backgroundColor?: string;
    textColor?: string;
  }[];
}

interface TwoColumnBlock extends TypedObject {
  _type: "twoColumn";
  leftTitle?: string;
  leftText?: string;
  leftColor?: string;
  rightTitle?: string;
  rightText?: string;
  rightColor?: string;
}

interface GalleryBlock extends TypedObject {
  _type: "gallery";
  title?: string;
  columns?: number;
  images?: {
    _key?: string;
    asset?: unknown;
    alt?: string;
    caption?: string;
  }[];
}

interface YouTubeVideoBlock extends TypedObject {
  _type: "youtubeVideo";
  title?: string;
  url?: string;
  caption?: string;
  layout?: "content" | "wide";
}

interface QADocumentationBlock extends TypedObject {
  _type: "qaDocumentation";
  title?: string;
  previewImage?: unknown;
  spreadsheetUrl?: string;
  caption?: string;
  layout?: "content" | "wide" | "full";
}

interface HighlightBlock extends TypedObject {
  _type: "highlight";
  label?: string;
  title?: string;
  text?: string;
  backgroundColor?: string;
  textColor?: string;
}

interface CodeBlock extends TypedObject {
  _type: "codeBlock";
  filename?: string;
  language?: string;
  code?: string;
}

interface SpacerBlock extends TypedObject {
  _type: "spacer";
  size?: "small" | "medium" | "large";
  showDivider?: boolean;
}

export type StudyCaseBlock =
  | PortableTextBlock
  | SectionTitleBlock
  | StudyCaseImageBlock
  | StatsBlock
  | CardGridBlock
  | TwoColumnBlock
  | GalleryBlock
  | YouTubeVideoBlock
  | QADocumentationBlock
  | HighlightBlock
  | CodeBlock
  | SpacerBlock;

/* ================================================= */
/* YOUTUBE HELPERS                                   */
/* ================================================= */

function getYouTubeVideoId(url: string): string | null {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.replace("www.", "");

    if (hostname === "youtube.com" || hostname === "m.youtube.com") {
      if (parsedUrl.pathname === "/watch") {
        return parsedUrl.searchParams.get("v");
      }

      const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
      if (
        pathParts[0] === "embed" ||
        pathParts[0] === "shorts" ||
        pathParts[0] === "live"
      ) {
        return pathParts[1] || null;
      }
    }

    if (hostname === "youtu.be") {
      const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
      return pathParts[0] || null;
    }

    return null;
  } catch {
    return null;
  }
}

function getYouTubeEmbedUrl(url?: string) {
  if (!url) return null;
  const videoId = getYouTubeVideoId(url);
  if (!videoId) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

/* ================================================= */
/* PORTABLE TEXT COMPONENTS — MEDIUM EDITORIAL FLOW  */
/* ================================================= */

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className={styles.paragraph}>{children}</p>,
    lead: ({ children }) => <p className={styles.leadParagraph}>{children}</p>,
    kicker: ({ children }) => <p className={styles.kickerLine}>{children}</p>,
    h2: ({ children }) => <h2 className={styles.richH2}>{children}</h2>,
    h3: ({ children }) => <h3 className={styles.richH3}>{children}</h3>,
    h4: ({ children }) => <h4 className={styles.richH4}>{children}</h4>,
    blockquote: ({ children }) => (
      <blockquote className={styles.quote}>{children}</blockquote>
    ),
  },

  list: {
    bullet: ({ children }) => <ul className={styles.list}>{children}</ul>,
    number: ({ children }) => <ol className={styles.list}>{children}</ol>,
  },

  marks: {
    code: ({ children }) => (
      <code className={styles.inlineCode}>{children}</code>
    ),
    highlight: ({ children }) => (
      <mark className={styles.inlineHighlight}>{children}</mark>
    ),
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "#";
      const external = href.startsWith("http");

      return (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={styles.inlineLink}
        >
          {children}
        </a>
      );
    },
  },

  types: {
    /* Legacy & structured Section Title — rendered seamlessly in Medium reading flow */
    sectionTitle: ({ value }) => {
      const block = value as SectionTitleBlock;

      return (
        <div className={styles.sectionTitleBlock}>
          {block.eyebrow && (
            <span className={styles.eyebrow}>{block.eyebrow}</span>
          )}

          {block.title && (
            <h2 className={styles.sectionHeading}>{block.title}</h2>
          )}

          {block.subtitle && (
            <p className={styles.sectionSubtitle}>{block.subtitle}</p>
          )}
        </div>
      );
    },

    /* Image */
    studyCaseImage: ({ value }) => {
      const block = value as StudyCaseImageBlock;
      if (!block.image) return null;

      const imageUrl = urlFor(block.image).width(1800).quality(90).url();

      const layoutClass =
        block.layout === "full"
          ? styles.imageFull
          : block.layout === "content"
            ? styles.imageContent
            : styles.imageWide;

      return (
        <figure className={`${styles.imageBlock} ${layoutClass}`}>
          <Image
            src={imageUrl}
            alt={block.alt || block.caption || "Project image"}
            width={1800}
            height={1100}
            className={`${styles.studyImage} ${
              block.borderRadius === false ? styles.noRadius : ""
            }`}
          />

          {block.caption && (
            <figcaption className={styles.caption}>{block.caption}</figcaption>
          )}
        </figure>
      );
    },

    /* Code Block (Medium-style) */
    codeBlock: ({ value }) => {
      const block = value as CodeBlock;
      if (!block.code) return null;

      return (
        <div className={styles.codeBlockWrap}>
          {(block.filename || block.language) && (
            <div className={styles.codeBlockHeader}>
              <span>{block.filename || block.language}</span>
              {block.filename && block.language && (
                <span className={styles.codeLangBadge}>{block.language}</span>
              )}
            </div>
          )}
          <pre className={styles.codePre}>
            <code>{block.code}</code>
          </pre>
        </div>
      );
    },

    /* Statistics */
    statsBlock: ({ value }) => {
      const block = value as StatsBlock;

      return (
        <section className={styles.statsSection}>
          {block.title && <h3 className={styles.blockTitle}>{block.title}</h3>}

          <div className={styles.statsGrid}>
            {block.items?.map((item, index) => (
              <div key={item._key || index} className={styles.statCard}>
                <strong className={styles.statValue}>{item.value}</strong>
                <span className={styles.statLabel}>{item.label}</span>
              </div>
            ))}
          </div>
        </section>
      );
    },

    /* Colored Cards */
    cardGrid: ({ value }) => {
      const block = value as CardGridBlock;

      return (
        <section className={styles.blockSection}>
          {block.title && <h3 className={styles.blockTitle}>{block.title}</h3>}

          <div
            className={styles.cardGrid}
            style={{
              gridTemplateColumns: `repeat(${
                block.columns || 2
              }, minmax(0, 1fr))`,
            }}
          >
            {block.cards?.map((card, index) => (
              <div
                key={card._key || index}
                className={styles.colorCard}
                style={{
                  backgroundColor: card.backgroundColor || "#FFFFFF",
                  color: card.textColor || "#1E293B",
                }}
              >
                {card.title && (
                  <h4 className={styles.colorCardTitle}>{card.title}</h4>
                )}

                {card.description && (
                  <p className={styles.colorCardText}>{card.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    },

    /* Two Column */
    twoColumn: ({ value }) => {
      const block = value as TwoColumnBlock;

      return (
        <section className={styles.twoColumn}>
          <div
            className={styles.columnCard}
            style={{
              backgroundColor: block.leftColor || "#FFFFFF",
            }}
          >
            {block.leftTitle && <h3>{block.leftTitle}</h3>}
            {block.leftText && <p>{block.leftText}</p>}
          </div>

          <div
            className={styles.columnCard}
            style={{
              backgroundColor: block.rightColor || "#FFFFFF",
            }}
          >
            {block.rightTitle && <h3>{block.rightTitle}</h3>}
            {block.rightText && <p>{block.rightText}</p>}
          </div>
        </section>
      );
    },

    /* Gallery */
    gallery: ({ value }) => {
      const block = value as GalleryBlock;

      return (
        <section className={styles.blockSection}>
          {block.title && <h3 className={styles.blockTitle}>{block.title}</h3>}

          <div
            className={styles.gallery}
            style={{
              gridTemplateColumns: `repeat(${
                block.columns || 2
              }, minmax(0, 1fr))`,
            }}
          >
            {block.images?.map((image, index) => {
              const imageUrl = urlFor(image).width(1400).quality(90).url();

              return (
                <figure
                  key={image._key || index}
                  className={styles.galleryItem}
                >
                  <Image
                    src={imageUrl}
                    alt={image.alt || image.caption || "Gallery image"}
                    width={1400}
                    height={900}
                    className={styles.galleryImage}
                  />

                  {image.caption && (
                    <figcaption className={styles.caption}>
                      {image.caption}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </div>
        </section>
      );
    },

    /* YouTube Video */
    youtubeVideo: ({ value }) => {
      const block = value as YouTubeVideoBlock;
      const embedUrl = getYouTubeEmbedUrl(block.url);
      if (!embedUrl) return null;

      const layoutClass =
        block.layout === "content"
          ? styles.youtubeContent
          : styles.youtubeWide;

      return (
        <section className={`${styles.youtubeSection} ${layoutClass}`}>
          {block.title && (
            <h3 className={styles.youtubeTitle}>{block.title}</h3>
          )}

          <div className={styles.youtubeFrame}>
            <iframe
              src={embedUrl}
              title={block.title || "Project walkthrough video"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>

          {block.caption && (
            <p className={styles.youtubeCaption}>{block.caption}</p>
          )}
        </section>
      );
    },

    /* QA Documentation */
    qaDocumentation: ({ value }) => {
      const block = value as QADocumentationBlock;
      if (!block.previewImage || !block.spreadsheetUrl) return null;

      const imageUrl = urlFor(block.previewImage)
        .width(2200)
        .quality(90)
        .url();

      const layoutClass =
        block.layout === "full"
          ? styles.qaFull
          : block.layout === "content"
            ? styles.qaContent
            : styles.qaWide;

      const previewImage = block.previewImage as { alt?: string };

      return (
        <section className={`${styles.qaSection} ${layoutClass}`}>
          {block.title && <h3 className={styles.qaTitle}>{block.title}</h3>}

          <a
            href={block.spreadsheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.qaPreviewLink}
            aria-label={`Open ${block.title || "QA documentation"} spreadsheet`}
          >
            <Image
              src={imageUrl}
              alt={previewImage.alt || block.title || "QA documentation"}
              width={2200}
              height={1250}
              className={styles.qaPreviewImage}
            />

            <span className={styles.qaOverlay}>
              View Full QA Documentation ↗
            </span>
          </a>

          {block.caption && (
            <p className={styles.qaCaption}>{block.caption}</p>
          )}
        </section>
      );
    },

    /* Highlight / Callout */
    highlight: ({ value }) => {
      const block = value as HighlightBlock;

      return (
        <aside
          className={styles.highlight}
          style={{
            backgroundColor: block.backgroundColor || "#0284c7",
            color: block.textColor || "#FFFFFF",
          }}
        >
          {block.label && (
            <span className={styles.highlightLabel}>{block.label}</span>
          )}

          {block.title && (
            <h3 className={styles.highlightTitle}>{block.title}</h3>
          )}

          {block.text && <p className={styles.highlightText}>{block.text}</p>}
        </aside>
      );
    },

    /* Medium-style Part Divider / Subtle Spacer */
    spacer: ({ value }) => {
      const block = value as SpacerBlock;

      if (block.showDivider) {
        return (
          <div className={styles.mediumDotsDivider} role="separator">
            <span />
            <span />
            <span />
          </div>
        );
      }

      const spacerClass =
        block.size === "large"
          ? styles.spacerLarge
          : block.size === "small"
            ? styles.spacerSmall
            : styles.spacerMedium;

      return <div className={spacerClass} aria-hidden="true" />;
    },
  },
};

/* ================================================= */
/* RENDERER                                          */
/* ================================================= */

export default function StudyCaseRenderer({
  value,
}: {
  value: StudyCaseBlock[];
}) {
  if (!value || value.length === 0) {
    return <p className={styles.empty}>Study case content belum tersedia.</p>;
  }

  return (
    <div className={styles.builder}>
      <PortableText value={value} components={components} />
    </div>
  );
}
