"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
  FiLayers,
  FiSearch,
  FiShield,
  FiX,
} from "react-icons/fi";
import type {
  CertificateCollectionViewItem,
  CertificateViewItem,
} from "@/sanity/lib/types";
import styles from "../styles/CertificateSection.module.css";

interface CertificateArchiveOverlayProps {
  collections: CertificateCollectionViewItem[];
  activeCollectionId: string;
  initialCertificateId?: string | null;
  onSelectCollection: (collectionId: string) => void;
  onClose: () => void;
}

export default function CertificateArchiveOverlay({
  collections,
  activeCollectionId,
  initialCertificateId = null,
  onSelectCollection,
  onClose,
}: CertificateArchiveOverlayProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(
    initialCertificateId,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const activeCollection = useMemo(
    () =>
      collections.find((c) => c.id === activeCollectionId) ?? collections[0],
    [collections, activeCollectionId],
  );

  // Reset selected certificate & search when switching provider collections
  useEffect(() => {
    setSelectedCertId(initialCertificateId);
    setSearchQuery("");
  }, [activeCollectionId, initialCertificateId]);

  const filteredCertificates = useMemo(() => {
    if (!activeCollection) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeCollection.certificates;
    return activeCollection.certificates.filter(
      (cert) =>
        cert.title.toLowerCase().includes(q) ||
        cert.issueDate.toLowerCase().includes(q) ||
        (cert.credentialId && cert.credentialId.toLowerCase().includes(q)) ||
        cert.skills?.some((s) => s.toLowerCase().includes(q)),
    );
  }, [activeCollection, searchQuery]);

  const selectedIndex = useMemo(() => {
    if (!activeCollection || !selectedCertId) return -1;
    return activeCollection.certificates.findIndex(
      (c) => c.id === selectedCertId,
    );
  }, [activeCollection, selectedCertId]);

  const selectedCertificate: CertificateViewItem | null =
    selectedIndex >= 0 && activeCollection
      ? activeCollection.certificates[selectedIndex]
      : null;

  useEffect(() => {
    setMounted(true);
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  // Focus appropriate control when entering collection vs detail view
  useEffect(() => {
    if (!mounted) return;
    if (selectedCertificate) {
      backButtonRef.current?.focus();
    } else {
      closeButtonRef.current?.focus();
    }
  }, [mounted, selectedCertificate]);

  // Keyboard accessibility: Escape (detail -> collection -> close), ArrowLeft/ArrowRight
  useEffect(() => {
    if (!mounted || !activeCollection) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (selectedCertificate) {
          setSelectedCertId(null);
        } else {
          onClose();
        }
        return;
      }

      if (selectedCertificate && activeCollection.certificates.length > 1) {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const nextIdx =
            (selectedIndex + 1) % activeCollection.certificates.length;
          setSelectedCertId(activeCollection.certificates[nextIdx].id);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prevIdx =
            (selectedIndex - 1 + activeCollection.certificates.length) %
            activeCollection.certificates.length;
          setSelectedCertId(activeCollection.certificates[prevIdx].id);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    mounted,
    activeCollection,
    selectedCertificate,
    selectedIndex,
    onClose,
  ]);

  if (!mounted || !activeCollection) return null;

  const totalInCollection = activeCollection.certificates.length;

  const handlePrevCert = () => {
    if (totalInCollection <= 1) return;
    const prevIdx = (selectedIndex - 1 + totalInCollection) % totalInCollection;
    setSelectedCertId(activeCollection.certificates[prevIdx].id);
  };

  const handleNextCert = () => {
    if (totalInCollection <= 1) return;
    const nextIdx = (selectedIndex + 1) % totalInCollection;
    setSelectedCertId(activeCollection.certificates[nextIdx].id);
  };

  return createPortal(
    <div
      className={styles.overlayBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={
        selectedCertificate
          ? `${selectedCertificate.title} preview`
          : `${activeCollection.title} certificate collection`
      }
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div ref={dialogRef} className={styles.archiveSheet}>
        {/* ===================================================
            TOP BAR
        =================================================== */}
        <div className={styles.sheetTopBar}>
          {selectedCertificate ? (
            <button
              ref={backButtonRef}
              type="button"
              className={styles.backToCollectionBtn}
              onClick={() => setSelectedCertId(null)}
            >
              <FiArrowLeft aria-hidden="true" />
              <span>
                Back to {activeCollection.title} ({totalInCollection})
              </span>
            </button>
          ) : (
            <div className={styles.collectionHeaderTitle}>
              {activeCollection.providerLogoUrl ? (
                <div className={styles.sheetLogoBox}>
                  <Image
                    src={activeCollection.providerLogoUrl}
                    alt={activeCollection.title}
                    width={36}
                    height={36}
                  />
                </div>
              ) : (
                <div className={styles.sheetLogoFallback}>
                  <FiLayers aria-hidden="true" />
                </div>
              )}

              <div>
                <div className={styles.sheetTitleRow}>
                  <h3 className={styles.sheetTitle}>
                    {activeCollection.title}
                  </h3>
                  <span className={styles.sheetCountBadge}>
                    {totalInCollection}{" "}
                    {totalInCollection === 1 ? "Certificate" : "Certificates"}
                  </span>
                </div>
                {activeCollection.description && (
                  <p className={styles.sheetSubtitle}>
                    {activeCollection.description}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className={styles.sheetTopActions}>
            {selectedCertificate && totalInCollection > 1 && (
              <div className={styles.certStepper}>
                <button
                  type="button"
                  onClick={handlePrevCert}
                  className={styles.stepperBtn}
                  aria-label="Previous certificate"
                >
                  <FiChevronLeft />
                </button>
                <span className={styles.stepperLabel}>
                  {selectedIndex + 1} / {totalInCollection}
                </span>
                <button
                  type="button"
                  onClick={handleNextCert}
                  className={styles.stepperBtn}
                  aria-label="Next certificate"
                >
                  <FiChevronRight />
                </button>
              </div>
            )}

            {!selectedCertificate && activeCollection.issuerWebsite && (
              <a
                href={activeCollection.issuerWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.issuerExternalBtn}
              >
                <span>Issuer Site</span>
                <FiExternalLink aria-hidden="true" />
              </a>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className={styles.closeSheetBtn}
              aria-label="Close certificate archive"
            >
              <FiX />
            </button>
          </div>
        </div>

        {/* ===================================================
            COLLECTION TABS + SEARCH (ONLY IN COLLECTION VIEW)
        =================================================== */}
        {!selectedCertificate && (
          <div className={styles.sheetToolbar}>
            <div
              className={styles.collectionTabs}
              role="tablist"
              aria-label="Switch certificate provider"
            >
              {collections.map((col) => {
                const isActive = col.id === activeCollection.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.collectionTab} ${
                      isActive ? styles.collectionTabActive : ""
                    }`}
                    onClick={() => onSelectCollection(col.id)}
                  >
                    <span>{col.title}</span>
                    <span className={styles.tabCount}>
                      {col.certificates.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {totalInCollection >= 5 && (
              <div className={styles.searchBox}>
                <FiSearch className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Filter ${activeCollection.title} certificates...`}
                  aria-label={`Filter ${activeCollection.title} certificates`}
                />
              </div>
            )}
          </div>
        )}

        {/* ===================================================
            SHEET BODY: COLLECTION GRID OR DETAIL PREVIEW
        =================================================== */}
        <div className={styles.sheetBody}>
          {selectedCertificate ? (
            <div className={styles.detailView}>
              <div className={styles.detailImageStage}>
                <Image
                  src={selectedCertificate.imageUrl}
                  alt={
                    selectedCertificate.imageAlt || selectedCertificate.title
                  }
                  width={1400}
                  height={980}
                  quality={95}
                  className={styles.detailImage}
                />
              </div>

              <div className={styles.detailSidebar}>
                <span className={styles.detailIssuerBadge}>
                  {selectedCertificate.issuer} · {selectedCertificate.issueDate}
                </span>

                <h4 className={styles.detailCertTitle}>
                  {selectedCertificate.title}
                </h4>

                {selectedCertificate.credentialId && (
                  <div className={styles.credentialBox}>
                    <span className={styles.credentialLabel}>
                      Credential / Serial ID
                    </span>
                    <code className={styles.credentialCode}>
                      {selectedCertificate.credentialId}
                    </code>
                  </div>
                )}

                {selectedCertificate.skills &&
                  selectedCertificate.skills.length > 0 && (
                    <div className={styles.detailSkills}>
                      {selectedCertificate.skills.map((skill) => (
                        <span key={skill} className={styles.detailSkillTag}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                <div className={styles.detailActions}>
                  {selectedCertificate.credentialUrl && (
                    <a
                      href={selectedCertificate.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.verifyPrimaryBtn}
                    >
                      <FiShield aria-hidden="true" />
                      <span>Verify Original Credential</span>
                      <FiExternalLink aria-hidden="true" />
                    </a>
                  )}

                  <a
                    href={selectedCertificate.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.openImageSecondaryBtn}
                  >
                    <span>Open Full Certificate Image</span>
                    <FiExternalLink aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          ) : filteredCertificates.length > 0 ? (
            <div className={styles.archiveGrid}>
              {filteredCertificates.map((cert) => (
                <button
                  key={cert.id}
                  type="button"
                  className={styles.archiveCertCard}
                  onClick={() => setSelectedCertId(cert.id)}
                >
                  <div className={styles.archiveThumbFrame}>
                    <Image
                      src={cert.imageUrl}
                      alt={cert.imageAlt || cert.title}
                      width={480}
                      height={340}
                      className={styles.archiveThumbImg}
                    />
                    {cert.credentialUrl && (
                      <span className={styles.verifiedChip}>
                        <FiShield aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className={styles.archiveCertBody}>
                    <span className={styles.archiveCertDate}>
                      {cert.issueDate}
                    </span>
                    <h4 className={styles.archiveCertTitle}>{cert.title}</h4>
                    <span className={styles.inspectHint}>
                      Preview certificate &rarr;
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className={styles.emptyFilterState}>
              No certificates matched &ldquo;{searchQuery}&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
