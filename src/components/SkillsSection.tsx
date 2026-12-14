import React from "react";
import Image from "next/image";
import {
  FiCheckCircle,
  FiCloud,
  FiCode,
  FiCpu,
  FiLayers,
  FiUsers,
} from "react-icons/fi";
import ScrollReveal from "./ScrollReveal";
import type { SkillCategoryItem } from "@/sanity/lib/types";
import styles from "../styles/SkillsSection.module.css";

interface SkillsSectionProps {
  heading?: string;
  subtitle?: string;
  categories: SkillCategoryItem[];
}

function getCategoryIcon(key: SkillCategoryItem["categoryKey"]) {
  switch (key) {
    case "qa":
      return <FiCheckCircle />;
    case "data":
      return <FiCpu />;
    case "web":
      return <FiCode />;
    case "design":
      return <FiLayers />;
    case "cloud":
      return <FiCloud />;
    case "collab":
      return <FiUsers />;
    default:
      return <FiCheckCircle />;
  }
}

const SkillsSection: React.FC<SkillsSectionProps> = ({
  heading = "Capabilities & Toolkit",
  subtitle = "Disciplines and tools I rely on to validate product quality, uncover insights from data, and craft dependable web experiences.",
  categories,
}) => {
  if (!categories || categories.length === 0) {
    return null;
  }

  const hasAnyHighlighted = categories.some((c) =>
    c.skills.some((s) => Boolean(s.highlight)),
  );

  return (
    <section id="skills" className={styles.skillsSection}>
      <div className="container">
        <ScrollReveal className={styles.sectionHeader}>
          <span className="section-eyebrow">What I Work With</span>
          <h2 className={styles.title}>{heading}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

          {hasAnyHighlighted && (
            <div className={styles.legendRow} aria-label="Skill badge legend">
              <span className={styles.legendItem}>
                <span className={styles.legendCoreDot} aria-hidden="true">
                  ✦
                </span>
                <span>Core Focus</span>
              </span>
              <span className={styles.legendDivider} aria-hidden="true" />
              <span className={styles.legendItem}>
                <span className={styles.legendStandardDot} aria-hidden="true" />
                <span>Supporting Tools &amp; Methods</span>
              </span>
            </div>
          )}
        </ScrollReveal>

        <div className={styles.bentoGrid}>
          {categories.map((category, index) => (
            <ScrollReveal
              key={category.id}
              delayMs={index * 80}
              className={styles.categoryCard}
            >
              <div className={styles.cardHeader}>
                <span className={styles.iconBadge} aria-hidden="true">
                  {getCategoryIcon(category.categoryKey)}
                </span>
                <div>
                  <h3 className={styles.categoryTitle}>{category.title}</h3>
                  {category.subtitle && (
                    <p className={styles.categorySubtitle}>
                      {category.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className={styles.skillTags}>
                {category.skills.map((skill) => (
                  <span
                    key={skill._key}
                    className={`${styles.skillPill} ${
                      skill.highlight ? styles.skillPillHighlight : ""
                    }`}
                    title={
                      skill.highlight ? "Core Focus / Primary Skill" : undefined
                    }
                  >
                    {skill.highlight && (
                      <span className={styles.coreSpark} aria-hidden="true">
                        ✦
                      </span>
                    )}
                    {skill.iconUrl && (
                      <Image
                        src={skill.iconUrl}
                        alt=""
                        width={16}
                        height={16}
                        className={styles.skillIcon}
                      />
                    )}
                    <span>{skill.name}</span>
                  </span>
                ))}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
