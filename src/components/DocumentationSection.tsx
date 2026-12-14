"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FiCalendar, FiMaximize2 } from "react-icons/fi";
import ScrollReveal from "./ScrollReveal";
import DocumentationModal from "./DocumentationModal";
import type { DocumentationViewItem } from "@/sanity/lib/types";
import styles from "../styles/DocumentationSection.module.css";

interface DocumentationSectionProps {
  items: DocumentationViewItem[];
  heading?: string;
  subtitle?: string;
}

const DocumentationSection: React.FC<DocumentationSectionProps> = ({
  items,
  heading = "Moments & Activities",
  subtitle = "Snapshots from speaking sessions, competitions, MC roles, and collaborative learning cohorts.",
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  if (!items || items.length === 0) {
    return null;
  }

  const displayedItems = showAll ? items : items.slice(0, 6);

  return (
    <section id="documentation" className={styles.documentationSection}>
      <div className="container">
        <ScrollReveal className={styles.sectionHeader}>
          <span className="section-eyebrow">Community & Speaking</span>
          <h2 className={styles.sectionTitle}>{heading}</h2>
          {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
        </ScrollReveal>

        <div className={styles.documentationGrid}>
          {displayedItems.map((doc, index) => (
            <ScrollReveal key={doc.id} delayMs={(index % 3) * 70}>
              <button
                type="button"
                className={styles.documentationCard}
                onClick={() => setSelectedIndex(index)}
                aria-label={`View activity details: ${doc.title}`}
              >
                <div className={styles.imageStage}>
                  <Image
                    src={doc.imageUrl}
                    alt={doc.imageAlt || doc.title}
                    fill
                    sizes="(max-width: 680px) 100vw, (max-width: 980px) 50vw, 380px"
                    className={styles.documentationThumbnail}
                  />
                  <span className={styles.categoryBadge}>{doc.category}</span>
                  <span className={styles.expandBadge} aria-hidden="true">
                    <FiMaximize2 />
                  </span>
                </div>

                <div className={styles.cardInfo}>
                  <span className={styles.documentationDate}>
                    <FiCalendar aria-hidden="true" />
                    {doc.date}
                  </span>
                  <h3 className={styles.documentationTitle}>{doc.title}</h3>
                  {doc.description && (
                    <p className={styles.documentationPreview}>
                      {doc.description}
                    </p>
                  )}
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>

        {items.length > 6 && (
          <div className={styles.moreRow}>
            <button
              type="button"
              className="btn"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? "Show Less" : `View All ${items.length} Moments`}
            </button>
          </div>
        )}
      </div>

      {selectedIndex !== null && items[selectedIndex] && (
        <DocumentationModal
          items={items}
          activeIndex={selectedIndex}
          onChangeIndex={(next) => setSelectedIndex(next)}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </section>
  );
};

export default DocumentationSection;
