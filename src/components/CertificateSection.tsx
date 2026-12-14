"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowRight,
  FiLayers,
  FiShield,
} from "react-icons/fi";
import ScrollReveal from "./ScrollReveal";
import CertificateArchiveOverlay from "./CertificateArchiveOverlay";
import type { CertificateCollectionViewItem } from "@/sanity/lib/types";
import styles from "../styles/CertificateSection.module.css";

interface CertificateSectionProps {
  collections: CertificateCollectionViewItem[];
  heading?: string;
  subtitle?: string;
  showAllPageLink?: boolean;
}

const CertificateSection: React.FC<CertificateSectionProps> = ({
  collections,
  heading = "Certificate Archive",
  subtitle = "Organized by issuing institution. Click any stacked provider card to browse individual credentials and verification links.",
  showAllPageLink = true,
}) => {
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    null,
  );

  const summary = useMemo(() => {
    let totalCerts = 0;
    let verifiedCerts = 0;
    for (const col of collections) {
      totalCerts += col.certificates.length;
      verifiedCerts += col.certificates.filter((c) =>
        Boolean(c.credentialUrl),
      ).length;
    }
    return {
      collectionsCount: collections.length,
      totalCerts,
      verifiedCerts,
    };
  }, [collections]);

  if (!collections || collections.length === 0) {
    return null;
  }

  return (
    <section id="certificates" className={styles.certificateSection}>
      <div className="container">
        <ScrollReveal className={styles.sectionHeader}>
          <span className="section-eyebrow">Verified Credentials</span>
          <h2 className={styles.sectionTitle}>{heading}</h2>
          {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}

          <div className={styles.archiveSummaryRow}>
            <span className={styles.summaryPill}>
              <FiLayers aria-hidden="true" />
              <strong>{summary.collectionsCount}</strong> Provider Collections
            </span>
            <span className={styles.summaryPill}>
              <strong>{summary.totalCerts}</strong> Certificates Archived
            </span>
            {summary.verifiedCerts > 0 && (
              <span className={styles.summaryPill}>
                <FiShield aria-hidden="true" />
                <strong>{summary.verifiedCerts}</strong> Online Verifiable
              </span>
            )}
          </div>
        </ScrollReveal>

        {/* STACKED COLLECTION CARDS GRID */}
        <div className={styles.collectionsGrid}>
          {collections.map((collection, index) => {
            const stackPreview = collection.certificates.slice(0, 3);
            const verifiedCount = collection.certificates.filter((c) =>
              Boolean(c.credentialUrl),
            ).length;

            return (
              <ScrollReveal
                key={collection.id}
                delayMs={index * 70}
                className={styles.collectionReveal}
              >
                <button
                  type="button"
                  className={styles.collectionCard}
                  style={
                    {
                      "--stack-accent": collection.accentColor || "#0284c7",
                    } as React.CSSProperties
                  }
                  onClick={() => setActiveCollectionId(collection.id)}
                  aria-label={`Open ${collection.title} collection containing ${collection.certificates.length} certificates`}
                >
                  {/* VISUAL LAYERED CERTIFICATE STACK */}
                  <div className={styles.stackStage}>
                    <span className={styles.countBadge}>
                      <FiLayers aria-hidden="true" />
                      {collection.certificates.length}{" "}
                      {collection.certificates.length === 1
                        ? "Cert"
                        : "Certs"}
                    </span>

                    <div className={styles.stackDeck} aria-hidden="true">
                      {/* Layer 3 (Back) */}
                      {stackPreview[2] ? (
                        <div
                          className={`${styles.stackCardLayer} ${styles.layerBack}`}
                        >
                          <Image
                            src={stackPreview[2].imageUrl}
                            alt=""
                            width={340}
                            height={240}
                            className={styles.layerImg}
                          />
                        </div>
                      ) : (
                        <div
                          className={`${styles.stackCardLayer} ${styles.layerBack} ${styles.layerGhost}`}
                        />
                      )}

                      {/* Layer 2 (Middle) */}
                      {stackPreview[1] ? (
                        <div
                          className={`${styles.stackCardLayer} ${styles.layerMid}`}
                        >
                          <Image
                            src={stackPreview[1].imageUrl}
                            alt=""
                            width={360}
                            height={250}
                            className={styles.layerImg}
                          />
                        </div>
                      ) : (
                        <div
                          className={`${styles.stackCardLayer} ${styles.layerMid} ${styles.layerGhost}`}
                        />
                      )}

                      {/* Layer 1 (Front Hero Certificate) */}
                      {stackPreview[0] && (
                        <div
                          className={`${styles.stackCardLayer} ${styles.layerFront}`}
                        >
                          <Image
                            src={stackPreview[0].imageUrl}
                            alt=""
                            width={420}
                            height={295}
                            className={styles.layerImg}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* PROVIDER METADATA */}
                  <div className={styles.collectionBody}>
                    <div className={styles.providerRow}>
                      {collection.providerLogoUrl ? (
                        <span className={styles.providerLogoWrap}>
                          <Image
                            src={collection.providerLogoUrl}
                            alt=""
                            width={28}
                            height={28}
                          />
                        </span>
                      ) : (
                        <span className={styles.providerMonogram}>
                          {collection.title.charAt(0).toUpperCase()}
                        </span>
                      )}

                      {collection.issuerLabel && (
                        <span className={styles.issuerLabel}>
                          {collection.issuerLabel}
                        </span>
                      )}
                    </div>

                    <h3 className={styles.collectionTitle}>
                      {collection.title}
                    </h3>

                    {collection.description && (
                      <p className={styles.collectionDesc}>
                        {collection.description}
                      </p>
                    )}

                    <div className={styles.collectionFooter}>
                      <span className={styles.verifiedMeta}>
                        {verifiedCount > 0 ? (
                          <>
                            <FiShield aria-hidden="true" />
                            {verifiedCount} verifiable
                          </>
                        ) : (
                          `${collection.certificates.length} archived`
                        )}
                      </span>

                      <span className={styles.openStackCta}>
                        <span>Open Stack</span>
                        <FiArrowRight className={styles.openStackArrow} />
                      </span>
                    </div>
                  </div>
                </button>
              </ScrollReveal>
            );
          })}
        </div>

        {showAllPageLink && (
          <div className={styles.bottomCtaRow}>
            <Link href="/certificates" className="btn">
              <span>Open Full Certificate Directory</span>
              <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {activeCollectionId && (
        <CertificateArchiveOverlay
          collections={collections}
          activeCollectionId={activeCollectionId}
          onSelectCollection={(id) => setActiveCollectionId(id)}
          onClose={() => setActiveCollectionId(null)}
        />
      )}
    </section>
  );
};

export default CertificateSection;
