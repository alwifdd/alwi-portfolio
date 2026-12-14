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
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiArrowUpRight, FiCheck, FiCopy, FiMapPin } from "react-icons/fi";
import InteractiveFooterClouds from "./InteractiveFooterClouds";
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
    case "whatsapp":
      return <FaWhatsapp />;
    case "youtube":
      return <FaYoutube />;
    default:
      return <FaGlobe />;
  }
}

const Footer: React.FC<FooterProps> = ({
  settings = DEFAULT_SITE_SETTINGS,
}) => {
  const [copied, setCopied] = useState(false);

  if (settings.showFooterSection === false) {
    return null;
  }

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

  const quickLinks = settings.footerQuickLinks ?? [];
  const socialLinks = settings.socialLinks ?? [];
  const hasRightDock = socialLinks.length > 0 || quickLinks.length > 0;
  const emailButtonText =
    settings.footerEmailButtonLabel?.trim() || settings.email;

  return (
    <footer id="contact" className={styles.footerOuter}>
      <ScrollReveal>
        <div className={styles.footerPortal}>
          <InteractiveFooterClouds />

          <div className={styles.portalContent}>
            <div
              className={`${styles.topGrid} ${
                !hasRightDock ? styles.topGridSingle : ""
              }`}
            >
              {/* Left CTA Column (tracked so clouds auto-blur smoothly behind white text) */}
              <div className={styles.ctaColumn} data-cloud-text-zone="true">
                {settings.contactEyebrow && (
                  <span className={styles.eyebrow}>
                    <span className={styles.pulseDot} />
                    <span>{settings.contactEyebrow}</span>
                  </span>
                )}

                {settings.footerHeadline && (
                  <h2 className={styles.headline}>{settings.footerHeadline}</h2>
                )}

                {settings.footerSubtitle && (
                  <p className={styles.subtitle}>{settings.footerSubtitle}</p>
                )}

                {settings.email && (
                  <div className={styles.emailBar}>
                    <a
                      href={`mailto:${settings.email}`}
                      className={styles.emailPrimaryBtn}
                    >
                      <FaEnvelope aria-hidden="true" />
                      <span>{emailButtonText}</span>
                      <FiArrowUpRight
                        className={styles.primaryBtnArrow}
                        aria-hidden="true"
                      />
                    </a>

                    {settings.showCopyEmailButton !== false && (
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className={`${styles.copyBtn} ${
                          copied ? styles.copyBtnCopied : ""
                        }`}
                        aria-label="Copy email address"
                      >
                        {copied ? <FiCheck /> : <FiCopy />}
                        <span>
                          {copied
                            ? settings.copiedEmailLabel || "Copied"
                            : settings.copyEmailLabel || "Copy"}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right High-Contrast Navy Glass Column */}
              {hasRightDock && (
                <div className={styles.glassDock}>
                  {socialLinks.length > 0 && (
                    <div className={styles.linkGroup}>
                      {settings.footerConnectHeading && (
                        <span className={styles.groupLabel}>
                          {settings.footerConnectHeading}
                        </span>
                      )}
                      <div className={styles.socialPills}>
                        {socialLinks.map((link, index) => {
                          const isMailto = link.url.startsWith("mailto:");
                          return (
                            <a
                              key={link._key || `${link.platform}-${index}`}
                              href={link.url}
                              target={isMailto ? undefined : "_blank"}
                              rel={
                                isMailto ? undefined : "noopener noreferrer"
                              }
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
                  )}

                  {quickLinks.length > 0 && (
                    <div className={styles.linkGroup}>
                      {settings.footerQuickLinksHeading && (
                        <span className={styles.groupLabel}>
                          {settings.footerQuickLinksHeading}
                        </span>
                      )}
                      <div className={styles.quickNav}>
                        {quickLinks.map((item, idx) => {
                          const isExternal =
                            item.openInNewTab ||
                            /^https?:\/\//i.test(item.href) ||
                            item.href.startsWith("mailto:");
                          const isCvEndpoint = item.href === "/cv";

                          if (isExternal || isCvEndpoint) {
                            return (
                              <a
                                key={item._key || `${item.href}-${idx}`}
                                href={item.href}
                                target={
                                  item.openInNewTab ||
                                  /^https?:\/\//i.test(item.href)
                                    ? "_blank"
                                    : undefined
                                }
                                rel={
                                  item.openInNewTab ||
                                  /^https?:\/\//i.test(item.href)
                                    ? "noopener noreferrer"
                                    : undefined
                                }
                                className={styles.quickNavPill}
                              >
                                {item.label}
                              </a>
                            );
                          }

                          return (
                            <Link
                              key={item._key || `${item.href}-${idx}`}
                              href={item.href}
                              className={styles.quickNavPill}
                            >
                              {item.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className={styles.bottomBar}>
              <div className={styles.brandMeta}>
                <span className={styles.monogram}>
                  {settings.logoText || "A"}
                  <span className={styles.monogramDot}>.</span>
                </span>
                {settings.copyrightText && (
                  <span className={styles.creditsText}>
                    {settings.copyrightText}
                  </span>
                )}
              </div>

              {settings.location && (
                <span className={styles.locationBadge}>
                  <FiMapPin aria-hidden="true" />
                  <span>{settings.location}</span>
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
