"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight, FiGithub } from "react-icons/fi";
import ScrollReveal from "./ScrollReveal";
import type { EnhancedProjectItem } from "./RecentWorkSection";
import styles from "../styles/RecentWorkSection.module.css";

interface RecentWorkSectionClientProps {
  projects: EnhancedProjectItem[];
  heading?: string;
  subtitle?: string;
}

function formatCategoryLabel(cat: string) {
  switch (cat) {
    case "ai-ml":
      return "AI / ML";
    case "data":
      return "Data";
    case "web":
      return "Web";
    case "ui-ux":
      return "UI / UX";
    default:
      return cat;
  }
}

const RecentWorkSectionClient: React.FC<RecentWorkSectionClientProps> = ({
  projects,
  heading = "Selected Work",
  subtitle,
}) => {
  if (!projects || projects.length === 0) {
    return null;
  }

  return (
    <section id="selected-work" className={styles.recentWorkSection}>
      <div className="container">
        <ScrollReveal className={styles.sectionHeader}>
          <span className="section-eyebrow">Featured Case Studies</span>
          <h2 className={styles.sectionTitle}>{heading}</h2>
          {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
        </ScrollReveal>

        <div className={styles.projectsContainer}>
          {projects.map((project, index) => {
            const isOdd = (index + 1) % 2 !== 0;

            return (
              <ScrollReveal key={project.id} delayMs={index * 80}>
                <article
                  className={`${styles.projectRow} ${
                    isOdd ? styles.oddRow : styles.evenRow
                  }`}
                >
                  {/* PROJECT VISUAL STAGE */}
                  <div
                    className={styles.projectImageColumn}
                    style={{
                      backgroundColor: project.bgColor || "#38bdf8",
                    }}
                  >
                    <div
                      className={styles.projectWavePattern}
                      style={{
                        backgroundImage: `url("${project.patternBg}")`,
                      }}
                    />

                    <Link
                      href={project.studyCaseLink}
                      className={styles.projectImageLink}
                      aria-label={`Read ${project.name} case study`}
                    >
                      <div className={styles.mockupStage}>
                        {project.screenshots.length > 0 ? (
                          <Image
                            src={project.screenshots[0]}
                            alt={`${project.name} preview`}
                            width={
                              project.mockupType === "mobile" ? 360 : 880
                            }
                            height={
                              project.mockupType === "mobile" ? 640 : 560
                            }
                            className={styles.screenshotImg}
                          />
                        ) : (
                          <div className={styles.placeholderMockup}>
                            {project.name}
                          </div>
                        )}
                      </div>

                      <span className={styles.cornerGlassBadge}>
                        <span>Case Study</span>
                        <FiArrowUpRight />
                      </span>
                    </Link>
                  </div>

                  {/* PROJECT CONTENT */}
                  <div className={styles.projectContentColumn}>
                    <div className={styles.metaRow}>
                      {project.categories &&
                        project.categories.map((cat) => (
                          <span key={cat} className={styles.categoryChip}>
                            {formatCategoryLabel(cat)}
                          </span>
                        ))}

                      {project.year && (
                        <span className={styles.yearChip}>{project.year}</span>
                      )}
                    </div>

                    <h3 className={styles.projectName}>{project.name}</h3>

                    {project.role && (
                      <p className={styles.projectRole}>{project.role}</p>
                    )}

                    <p className={styles.projectDescription}>
                      {project.description}
                    </p>

                    {project.technologies.length > 0 && (
                      <div className={styles.projectTechs}>
                        {project.technologies.map((tech, techIdx) => (
                          <span key={techIdx} className={styles.techTag}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className={styles.cardActions}>
                      <Link
                        href={project.studyCaseLink}
                        className={styles.studyCaseButton}
                      >
                        <span>Read Study Case</span>
                        <FiArrowRight className={styles.btnArrow} />
                      </Link>

                      {project.demoLink && (
                        <a
                          href={project.demoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.actionPill}
                        >
                          <span>Live Demo</span>
                          <FiArrowUpRight />
                        </a>
                      )}

                      {project.githubLink && (
                        <a
                          href={project.githubLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.actionPill}
                        >
                          <FiGithub />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <div className={styles.viewAllRow}>
          <Link href="/projects" className="btn">
            <span>View All Projects</span>
            <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RecentWorkSectionClient;
