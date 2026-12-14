"use client";

import React, { useState } from "react";
import Image from "next/image";
import ScrollReveal from "./ScrollReveal";
import type { ArticleViewItem } from "@/sanity/lib/types";
import styles from "../styles/ArticlesSection.module.css";

export type Article = ArticleViewItem;

type ArticlesSectionProps = {
  articles: Article[];
  heading?: string;
  subtitle?: string;
};

const getAccent = (category?: string) => {
  const normalized = category?.toLowerCase() || "";

  if (normalized.includes("qa") || normalized.includes("testing")) {
    return {
      color: "#0284c7",
      soft: "rgba(255, 255, 255, 0.88)",
    };
  }

  if (normalized.includes("data")) {
    return {
      color: "#2563eb",
      soft: "rgba(255, 255, 255, 0.88)",
    };
  }

  if (
    normalized.includes("ai") ||
    normalized.includes("ml") ||
    normalized.includes("machine")
  ) {
    return {
      color: "#0ea5e9",
      soft: "rgba(255, 255, 255, 0.88)",
    };
  }

  if (normalized.includes("ui") || normalized.includes("ux")) {
    return {
      color: "#06b6d4",
      soft: "rgba(255, 255, 255, 0.88)",
    };
  }

  return {
    color: "#2563eb",
    soft: "rgba(255, 255, 255, 0.88)",
  };
};

const ArticlesSection: React.FC<ArticlesSectionProps> = ({
  articles,
  heading = "What I Read & Write",
  subtitle = "Notes, technical explorations, and stories I've been writing and learning along the way.",
}) => {
  const [showAll, setShowAll] = useState(false);

  if (!articles || articles.length === 0) {
    return null;
  }

  const visibleArticles = showAll ? articles : articles.slice(0, 3);

  return (
    <section id="writing" className={styles.section}>
      <div className={styles.container}>
        <ScrollReveal className={styles.heading}>
          <span className="section-eyebrow">Writing & Notes</span>
          <h2 className={styles.title}>{heading}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </ScrollReveal>

        <div className={styles.grid}>
          {visibleArticles.map((article, index) => {
            const accent = getAccent(article.category);

            return (
              <ScrollReveal key={article._id} delayMs={index * 70}>
                <a
                  href={article.mediumUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.card}
                  style={
                    {
                      "--accent": accent.color,
                      "--accent-soft": accent.soft,
                    } as React.CSSProperties
                  }
                >
                  <div className={styles.imageWrapper}>
                    <Image
                      src={article.thumbnailUrl}
                      alt={article.thumbnailAlt || article.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 380px"
                      className={styles.image}
                    />

                    <div className={styles.glass}>
                      <div className={styles.meta}>
                        {article.category && <span>{article.category}</span>}
                        {article.category && article.readTime && (
                          <span> · </span>
                        )}
                        {article.readTime && <span>{article.readTime}</span>}
                      </div>

                      <h3 className={styles.cardTitle}>{article.title}</h3>
                    </div>
                  </div>

                  <div className={styles.cardBody}>
                    <p>{article.description}</p>

                    <span className={styles.readMore}>
                      Read on Medium
                      <span className={styles.arrow}>↗</span>
                    </span>
                  </div>
                </a>
              </ScrollReveal>
            );
          })}
        </div>

        {articles.length > 3 && (
          <div className={styles.showMoreWrapper}>
            <button
              type="button"
              className="btn"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? "Show Fewer Articles" : `Show All ${articles.length} Articles`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ArticlesSection;
