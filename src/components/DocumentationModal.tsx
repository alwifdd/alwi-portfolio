"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { FiCalendar, FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import type { DocumentationViewItem } from "@/sanity/lib/types";
import styles from "../styles/DocumentationModal.module.css";

interface DocumentationModalProps {
  items: DocumentationViewItem[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

const DocumentationModal: React.FC<DocumentationModalProps> = ({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}) => {
  const [mounted, setMounted] = useState(false);
  const doc = items[activeIndex];

  useEffect(() => {
    setMounted(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight" && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (event.key === "ArrowLeft" && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  if (!mounted || !doc) return null;

  return createPortal(
    <div
      className={styles.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <div className={styles.headerMeta}>
            <span className={styles.categoryChip}>{doc.category}</span>
            <span className={styles.dateChip}>
              <FiCalendar aria-hidden="true" />
              {doc.date}
            </span>
          </div>

          <div className={styles.headerControls}>
            {items.length > 1 && (
              <div className={styles.stepper}>
                <button
                  type="button"
                  onClick={() =>
                    onChangeIndex(
                      (activeIndex - 1 + items.length) % items.length,
                    )
                  }
                  aria-label="Previous moment"
                >
                  <FiChevronLeft />
                </button>
                <span>
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeIndex((activeIndex + 1) % items.length)
                  }
                  aria-label="Next moment"
                >
                  <FiChevronRight />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className={styles.closeButton}
              aria-label="Close modal"
            >
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.imageStage}>
          <Image
            src={doc.imageUrl}
            alt={doc.imageAlt || doc.title}
            width={1100}
            height={740}
            quality={95}
            className={styles.modalImage}
          />
        </div>

        <div className={styles.modalDetails}>
          <h3 className={styles.modalTitle}>{doc.title}</h3>
          {doc.description && (
            <p className={styles.modalDescription}>{doc.description}</p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default DocumentationModal;
