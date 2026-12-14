"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaEnvelope,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedinIn,
  FaMediumM,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiArrowUpRight, FiCheck, FiCopy, FiMapPin } from "react-icons/fi";
import FluidBlueBackground from "./FluidBlueBackground";
import ScrollReveal from "./ScrollReveal";
import type { SiteSettingsData, SocialLinkItem } from "@/sanity/lib/types";
import { DEFAULT_SITE_SETTINGS } from "@/sanity/lib/portfolioData";
import styles from "../styles/Footer.module.css";

interface FooterProps {
  settings?: SiteSettingsData;
}

function getSocialIcon(platform: SocialLinkItem["platform"]) {
  switch (platform) {
    case "email":
      return <FaEnvelope />;
    case "linkedin":
      return <FaLinkedinIn />;
    case "instagram":
      return <FaInstagram />;
    case "github":
      return <FaGithub />;
    case "medium":
      return <FaMediumM />;
    case "twitter":
      return <FaXTwitter />;
    default:
      return <FaGlobe />;
  }
}

const Footer: React.FC<FooterProps> = ({
  settings = DEFAULT_SITE_SETTINGS,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    if (!settings.email) return;
    try {
      await navigator.clipboard.writeText(settings.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${settings.email}`;
    }
  };

  return (
    <footer id="contact" className={styles.footerOuter}>
      <ScrollReveal>
        <div className={styles.footerPortal}>
          <FluidBlueBackground variant="footer" />

          <div className={styles.portalContent}>
            <div className={styles.topGrid}>
              {/* Left CTA Column */}
              <div className={styles.ctaColumn}>
                {settings.contactEyebrow && (
                  <span className={styles.eyebrow}>
                    <span className={styles.pulseDot} />
                    <span>{settings.contactEyebrow}</span>
                  </span>
                )}

                <h2 className={styles.headline}>{settings.footerHeadline}</h2>

                <p className={styles.subtitle}>{settings.footerSubtitle}</p>

                {settings.email && (
                  <div className={styles.emailBar}>
                    <a
                      href={`mailto:${settings.email}`}
                      className={styles.emailPrimaryBtn}
                    >
                      <FaEnvelope aria-hidden="true" />
                      <span>{settings.email}</span>
                      <FiArrowUpRight
                        className={styles.primaryBtnArrow}
                        aria-hidden="true"
                      />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className={`${styles.copyBtn} ${
                        copied ? styles.copyBtnCopied : ""
                      }`}
                      aria-label="Copy email address"
                    >
                      {copied ? <FiCheck /> : <FiCopy />}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Right Frosted Glass Column */}
              <div className={styles.glassDock}>
                <div className={styles.linkGroup}>
                  <span className={styles.groupLabel}>Connect</span>
                  <div className={styles.socialPills}>
                    {settings.socialLinks.map((link, index) => {
                      const isMailto = link.url.startsWith("mailto:");
                      return (
                        <a
                          key={link._key || `${link.platform}-${index}`}
                          href={link.url}
                          target={isMailto ? undefined : "_blank"}
                          rel={isMailto ? undefined : "noopener noreferrer"}
                          className={styles.socialPill}
                          aria-label={link.label}
                        >
                          <span className={styles.socialIcon}>
                            {getSocialIcon(link.platform)}
                          </span>
                          <span>{link.label}</span>
                          <FiArrowUpRight className={styles.pillArrow} />
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.linkGroup}>
                  <span className={styles.groupLabel}>Quick Jump</span>
                  <div className={styles.quickNav}>
                    <Link href="/#selected-work">Selected Work</Link>
                    <Link href="/projects">All Projects</Link>
                    <Link href="/#skills">Toolkit</Link>
                    <Link href="/#experience">Experience</Link>
                    <Link href="/certificates">Certificates</Link>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.bottomBar}>
              <div className={styles.brandMeta}>
                <span className={styles.monogram}>
                  {settings.logoText}
                  <span className={styles.monogramDot}>.</span>
                </span>
                <span className={styles.creditsText}>
                  {settings.copyrightText}
                </span>
              </div>

              {settings.location && (
                <span className={styles.locationBadge}>
                  <FiMapPin aria-hidden="true" />
                  {settings.location}
                </span>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
};

export default Footer;
