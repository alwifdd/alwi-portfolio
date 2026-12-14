"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { FiGrid, FiLayers, FiSearch, FiShield } from "react-icons/fi";
import CertificateSection from "./CertificateSection";
import CertificateArchiveOverlay from "./CertificateArchiveOverlay";
import type { CertificateCollectionViewItem } from "@/sanity/lib/types";
import styles from "../app/(subpages)/certificates/CertificatesPage.module.css";

interface CertificatesDirectoryClientProps {
  collections: CertificateCollectionViewItem[];
}

export default function CertificatesDirectoryClient({
  collections,
}: CertificatesDirectoryClientProps) {
  const [viewMode, setViewMode] = useState<"stacks" | "directory">("stacks");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [overlayTarget, setOverlayTarget] = useState<{
    collectionId: string;
    certificateId: string | null;
  } | null>(null);

  const flatEntries = useMemo(() => {
    return collections.flatMap((col) =>
      col.certificates.map((cert) => ({
        collectionId: col.id,
        collectionTitle: col.title,
        cert,
      })),
    );
  }, [collections]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return flatEntries.filter(({ collectionId, collectionTitle, cert }) => {
      if (providerFilter !== "all" && collectionId !== providerFilter) {
        return false;
      }
      if (!q) return true;
      return (
        cert.title.toLowerCase().includes(q) ||
        collectionTitle.toLowerCase().includes(q) ||
        cert.issueDate.toLowerCase().includes(q) ||
        (cert.credentialId && cert.credentialId.toLowerCase().includes(q))
      );
    });
  }, [flatEntries, providerFilter, searchQuery]);

  return (
    <div className={styles.directoryWrapper}>
      <div className="container">
        <div className={styles.modeBar}>
          <div
            className={styles.modeSwitch}
            role="tablist"
            aria-label="Certificate archive view mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "stacks"}
              className={`${styles.modeBtn} ${
                viewMode === "stacks" ? styles.modeBtnActive : ""
              }`}
              onClick={() => setViewMode("stacks")}
            >
              <FiLayers aria-hidden="true" />
              <span>Provider Stacks</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "directory"}
              className={`${styles.modeBtn} ${
                viewMode === "directory" ? styles.modeBtnActive : ""
              }`}
              onClick={() => setViewMode("directory")}
            >
              <FiGrid aria-hidden="true" />
              <span>Search All ({flatEntries.length})</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === "stacks" ? (
        <CertificateSection
          collections={collections}
          heading="Certificate Archive"
          subtitle="Browse my verified credentials organized by issuing institution. Select any stacked collection card to inspect certificates inside."
          showAllPageLink={false}
        />
      ) : (
        <section className={styles.flatSection}>
          <div className="container">
            <div className={styles.flatHeader}>
              <span className="section-eyebrow">Complete Directory</span>
              <h1 className={styles.flatTitle}>All Certificates</h1>
              <p className={styles.flatSubtitle}>
                Search or filter across {flatEntries.length} archived
                certificates from {collections.length} providers.
              </p>
            </div>

            <div className={styles.controlsRow}>
              <div className={styles.providerPills}>
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    providerFilter === "all" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setProviderFilter("all")}
                >
                  All ({flatEntries.length})
                </button>
                {collections.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    className={`${styles.filterPill} ${
                      providerFilter === col.id ? styles.filterPillActive : ""
                    }`}
                    onClick={() => setProviderFilter(col.id)}
                  >
                    {col.title} ({col.certificates.length})
                  </button>
                ))}
              </div>

              <div className={styles.searchInputWrap}>
                <FiSearch className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, provider, serial ID..."
                  aria-label="Search all certificates"
                />
              </div>
            </div>

            {filteredEntries.length > 0 ? (
              <div className={styles.certificatesGrid}>
                {filteredEntries.map(({ collectionId, collectionTitle, cert }) => (
                  <button
                    key={cert.id}
                    type="button"
                    className={styles.certificateCard}
                    onClick={() =>
                      setOverlayTarget({
                        collectionId,
                        certificateId: cert.id,
                      })
                    }
                  >
                    <div className={styles.thumbStage}>
                      <Image
                        src={cert.imageUrl}
                        alt={cert.imageAlt || cert.title}
                        width={460}
                        height={320}
                        className={styles.certificateThumbnail}
                      />
                      {cert.credentialUrl && (
                        <span className={styles.verifiedTag}>
                          <FiShield aria-hidden="true" />
                          Verified
                        </span>
                      )}
                    </div>

                    <div className={styles.cardInfo}>
                      <span className={styles.certificateIssuer}>
                        {collectionTitle} · {cert.issueDate}
                      </span>
                      <h2 className={styles.certificateName}>{cert.title}</h2>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className={styles.noResults}>
                No certificates matched your filter.
              </div>
            )}
          </div>

          {overlayTarget && (
            <CertificateArchiveOverlay
              collections={collections}
              activeCollectionId={overlayTarget.collectionId}
              initialCertificateId={overlayTarget.certificateId}
              onSelectCollection={(nextColId) =>
                setOverlayTarget({
                  collectionId: nextColId,
                  certificateId: null,
                })
              }
              onClose={() => setOverlayTarget(null)}
            />
          )}
        </section>
      )}
    </div>
  );
}
