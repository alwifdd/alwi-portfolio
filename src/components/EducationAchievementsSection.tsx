import React from "react";
import Image from "next/image";
import { FiAward, FiBookOpen, FiExternalLink } from "react-icons/fi";
import ScrollReveal from "./ScrollReveal";
import type {
  AchievementViewItem,
  EducationViewItem,
} from "@/sanity/lib/types";
import styles from "../styles/EducationAchievementsSection.module.css";

interface EducationAchievementsSectionProps {
  heading?: string;
  subtitle?: string;
  education: EducationViewItem[];
  achievements: AchievementViewItem[];
}

const EducationAchievementsSection: React.FC<
  EducationAchievementsSectionProps
> = ({
  heading = "Academic Foundation & Milestones",
  subtitle = "Formal Information Systems education paired with national scholarship cohorts, field research, and technical recognitions.",
  education,
  achievements,
}) => {
  if (education.length === 0 && achievements.length === 0) {
    return null;
  }

  return (
    <section id="milestones" className={styles.section}>
      <div className="container">
        <ScrollReveal className={styles.sectionHeader}>
          <span className="section-eyebrow">Education & Recognition</span>
          <h2 className={styles.title}>{heading}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </ScrollReveal>

        <div className={styles.layoutGrid}>
          {/* Left Column: Education */}
          {education.length > 0 && (
            <div className={styles.educationColumn}>
              {education.map((edu, index) => (
                <ScrollReveal
                  key={edu.id}
                  delayMs={index * 80}
                  className={styles.eduCard}
                >
                  <div className={styles.eduTop}>
                    <div className={styles.eduBadgeRow}>
                      <span className={styles.eduIcon}>
                        <FiBookOpen aria-hidden="true" />
                      </span>
                      <span className={styles.eduPeriod}>{edu.period}</span>
                    </div>

                    {edu.gpa && (
                      <span className={styles.gpaBadge}>{edu.gpa}</span>
                    )}
                  </div>

                  <div className={styles.eduIdentity}>
                    {edu.logoUrl && (
                      <div className={styles.eduLogoBox}>
                        <Image
                          src={edu.logoUrl}
                          alt={edu.institution}
                          width={56}
                          height={56}
                          className={styles.eduLogo}
                        />
                      </div>
                    )}
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <h3 className={styles.eduInstitution}>
                          {edu.institution}
                        </h3>
                        {edu.institutionUrl && (
                          <a
                            href={edu.institutionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.proofLink}
                            aria-label={`Visit ${edu.institution}`}
                          >
                            <FiExternalLink />
                          </a>
                        )}
                      </div>
                      <p className={styles.eduDegree}>{edu.degree}</p>
                    </div>
                  </div>

                  {edu.highlights.length > 0 && (
                    <ul className={styles.eduHighlights}>
                      {edu.highlights.map((point, pIdx) => (
                        <li key={pIdx}>{point}</li>
                      ))}
                    </ul>
                  )}
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* Right Column: Achievements & Milestones */}
          {achievements.length > 0 && (
            <div className={styles.achievementsColumn}>
              {achievements.map((ach, index) => (
                <ScrollReveal
                  key={ach.id}
                  delayMs={80 + index * 70}
                  className={styles.achievementCard}
                >
                  <div className={styles.achHeader}>
                    <div className={styles.achMeta}>
                      <span className={styles.achIcon} aria-hidden="true">
                        <FiAward />
                      </span>
                      <span className={styles.achOrg}>{ach.organization}</span>
                      {ach.year && (
                        <span className={styles.achYear}>· {ach.year}</span>
                      )}
                    </div>

                    {ach.proofUrl && (
                      <a
                        href={ach.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.proofLink}
                        aria-label={`Verify ${ach.title}`}
                      >
                        <FiExternalLink />
                      </a>
                    )}
                  </div>

                  <h3 className={styles.achTitle}>{ach.title}</h3>

                  {ach.badge && (
                    <span className={styles.achBadge}>{ach.badge}</span>
                  )}

                  {ach.description && (
                    <p className={styles.achDescription}>{ach.description}</p>
                  )}
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default EducationAchievementsSection;
