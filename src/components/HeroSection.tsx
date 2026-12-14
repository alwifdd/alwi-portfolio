"use client";

import React from "react";
import { FiArrowDown, FiArrowRight, FiSend } from "react-icons/fi";
import FluidBlueBackground from "./FluidBlueBackground";
import type { SiteSettingsData } from "@/sanity/lib/types";
import { DEFAULT_SITE_SETTINGS } from "@/sanity/lib/portfolioData";
import styles from "../styles/HeroSection.module.css";

interface HeroSectionProps {
  settings?: SiteSettingsData;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  settings = DEFAULT_SITE_SETTINGS,
}) => {
  return (
    <section id="hero" className={styles.heroSection}>
      <FluidBlueBackground variant="hero" />

      <div className={styles.heroContent}>
        {/* Headline */}
        <h1 className={styles.heroTitle}>
          <span>{settings.greeting} </span>
          <span className={styles.nameHighlight}>
            {settings.nameHighlight}
            <span className={styles.nameSpark} aria-hidden="true">
              .
            </span>
          </span>
        </h1>

        {/* Role Focus Line */}
        {settings.roleBadge && (
          <p className={styles.roleTagline}>{settings.roleBadge}</p>
        )}

        {/* Personal Intro */}
        <p className={styles.heroDescription}>{settings.heroDescription}</p>

        {/* Friendly Microcopy */}
        {settings.heroMicrocopy && (
          <p className={styles.heroMicrocopy}>{settings.heroMicrocopy}</p>
        )}

        {/* Primary & Secondary CTAs */}
        <div className={styles.ctaRow}>
          <a href="#selected-work" className={styles.primaryCta}>
            <span>{settings.primaryCtaLabel}</span>
            <FiArrowRight className={styles.ctaIcon} aria-hidden="true" />
          </a>

          <a href="#contact" className={styles.secondaryCta}>
            <FiSend className={styles.ctaIconSecondary} aria-hidden="true" />
            <span>{settings.secondaryCtaLabel}</span>
          </a>
        </div>

        {/* Gentle Scroll Cue */}
        <a
          href="#selected-work"
          className={styles.scrollCue}
          aria-label="Scroll to selected work"
        >
          <span className={styles.scrollButton}>
            <FiArrowDown aria-hidden="true" />
          </span>
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
