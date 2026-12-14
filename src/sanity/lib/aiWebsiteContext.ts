// src/sanity/lib/aiWebsiteContext.ts
import { client } from "./client";
import { experiencesQuery } from "./queries";
import {
  getArticles,
  getCertificateCollections,
  getDocumentation,
  getEducationAndAchievements,
  getSiteSettings,
  getSkillCategories,
  getTestimonials,
} from "./portfolioData";

interface RawPortableChild {
  text?: string;
}

interface RawStudyCaseItem {
  _type?: string;
  style?: string;
  children?: RawPortableChild[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  label?: string;
  text?: string;
  caption?: string;
  spreadsheetUrl?: string;
  leftTitle?: string;
  leftText?: string;
  rightTitle?: string;
  rightText?: string;
  items?: Array<{ value?: string; label?: string }>;
  cards?: Array<{ title?: string; description?: string }>;
  images?: Array<{ caption?: string; alt?: string }>;
}

interface AiProjectRecord {
  title: string;
  slug: string;
  shortDescription?: string;
  categories?: string[];
  year?: string;
  role?: string;
  duration?: string;
  technologies?: string[];
  githubUrl?: string;
  demoUrl?: string;
  featured?: boolean;
  studyCase?: RawStudyCaseItem[];
}

interface AiExperienceRecord {
  companyName: string;
  title: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string[];
  companyUrl?: string;
}

const aiFullProjectsQuery = `
  *[_type == "project" && visible != false]
  | order(featured desc, coalesce(order, 100) asc, _createdAt desc) {
    title,
    "slug": slug.current,
    shortDescription,
    categories,
    year,
    role,
    duration,
    technologies,
    githubUrl,
    demoUrl,
    featured,
    studyCase
  }
`;

function extractStudyCaseSummary(blocks?: RawStudyCaseItem[]): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return "";

  const lines: string[] = [];

  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;

    switch (block._type) {
      case "block": {
        const text = (block.children || [])
          .map((c) => c?.text || "")
          .join("")
          .replace(/\s+/g, " ")
          .trim();
        if (text) {
          const isHeading =
            block.style === "h1" ||
            block.style === "h2" ||
            block.style === "h3" ||
            block.style === "kicker";
          lines.push(isHeading ? `[${text}]` : text);
        }
        break;
      }

      case "sectionTitle": {
        const parts = [block.title, block.subtitle].filter(Boolean).join(" — ");
        if (parts) lines.push(`[${parts}]`);
        break;
      }

      case "statsBlock": {
        const stats = (block.items || [])
          .filter((i) => i?.value || i?.label)
          .map((i) => `${i.value ?? ""} (${i.label ?? ""})`.trim())
          .join(", ");
        if (stats) {
          lines.push(
            `${block.title ? `${block.title}: ` : "Metrics: "}${stats}`,
          );
        }
        break;
      }

      case "cardGrid": {
        const cards = (block.cards || [])
          .filter((c) => c?.title || c?.description)
          .map((c) =>
            [c.title, c.description].filter(Boolean).join(": ").trim(),
          )
          .join(" | ");
        if (cards) {
          lines.push(`${block.title ? `${block.title}: ` : ""}${cards}`);
        }
        break;
      }

      case "twoColumn": {
        const left = [block.leftTitle, block.leftText]
          .filter(Boolean)
          .join(": ");
        const right = [block.rightTitle, block.rightText]
          .filter(Boolean)
          .join(": ");
        const combined = [left, right].filter(Boolean).join(" | ");
        if (combined) lines.push(combined);
        break;
      }

      case "highlight": {
        const hl = [block.label, block.title, block.text]
          .filter(Boolean)
          .join(" — ");
        if (hl) lines.push(`Highlight: ${hl}`);
        break;
      }

      case "qaDocumentation": {
        const qa = [
          block.title || "QA Documentation",
          block.caption,
          block.spreadsheetUrl ? `Sheet: ${block.spreadsheetUrl}` : "",
        ]
          .filter(Boolean)
          .join(" — ");
        if (qa) lines.push(qa);
        break;
      }

      case "studyCaseImage": {
        if (block.caption) lines.push(`Visual note: ${block.caption}`);
        break;
      }

      default:
        break;
    }
  }

  // Cap per-project study case digest to ~1800 chars so prompt stays fast & token-lean while keeping all key facts
  const full = lines.join(" ").replace(/\s+/g, " ").trim();
  return full.length > 1800 ? `${full.slice(0, 1800)}...` : full;
}

function formatPeriod(start?: string, end?: string, isCurrent?: boolean) {
  if (!start && !end) return "";
  const fmt = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  };
  const s = fmt(start);
  const e = isCurrent ? "Present" : fmt(end);
  return [s, e].filter(Boolean).join(" – ");
}

let cachedSnapshot: { text: string; expiresAt: number } | null = null;

/**
 * Automatically reads the ENTIRE live portfolio website from Sanity CMS
 * (Hero, CV, Projects + full Study Cases, Skills, Experience, Education,
 * Achievements, Certificates, Testimonials, Articles, Documentation, Contacts).
 */
export async function getFullLiveWebsiteKnowledge(): Promise<string> {
  const now = Date.now();
  if (cachedSnapshot && now < cachedSnapshot.expiresAt) {
    return cachedSnapshot.text;
  }

  try {
    const [
      settings,
      projects,
      experiences,
      skillCategories,
      eduAndAch,
      certCollections,
      testimonials,
      articles,
      documentation,
    ] = await Promise.all([
      getSiteSettings(),
      client.fetch<AiProjectRecord[]>(
        aiFullProjectsQuery,
        {},
        { next: { revalidate: 60 } },
      ),
      client.fetch<AiExperienceRecord[]>(
        experiencesQuery,
        {},
        { next: { revalidate: 60 } },
      ),
      getSkillCategories(),
      getEducationAndAchievements(),
      getCertificateCollections(),
      getTestimonials(),
      getArticles(),
      getDocumentation(),
    ]);

    const sections: string[] = [];

    // 1. PROFILE, CONTACTS & CV
    const socialsText = settings.socialLinks
      .map((s) => `${s.label}: ${s.url}`)
      .join(" | ");
    sections.push(
      [
        "=== LIVE WEBSITE SNAPSHOT (AUTO-SYNCED FROM SANITY CMS) ===",
        `Name: ${settings.fullName} (${settings.nameHighlight})`,
        `Focus Tagline: ${settings.roleBadge}`,
        `Hero Bio: ${settings.heroDescription}`,
        `Location: ${settings.location}`,
        `Primary Email: ${settings.email}`,
        `Direct CV / Resume PDF Download Link: https://alwifuad.vercel.app/cv`,
        socialsText ? `Social & Contact Links: ${socialsText}` : "",
        settings.aiExtraKnowledge
          ? `Latest Owner Notes from CMS:\n${settings.aiExtraKnowledge}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );

    // 2. PROFESSIONAL EXPERIENCE TIMELINE
    if (experiences.length > 0) {
      const expLines = experiences.map((e, idx) => {
        const period = formatPeriod(e.startDate, e.endDate, e.isCurrent);
        const meta = [e.type, period].filter(Boolean).join(", ");
        const bullets = (e.description || []).join(" ");
        return `${idx + 1}. ${e.title} at ${e.companyName}${
          meta ? ` (${meta})` : ""
        }: ${bullets}`;
      });
      sections.push(
        `=== EXPERIENCE TIMELINE (ON WEBSITE /#experience) ===\n${expLines.join("\n")}`,
      );
    }

    // 3. PROJECTS & FULL STUDY CASES
    if (projects.length > 0) {
      const projLines = projects.map((p, idx) => {
        const pageUrl = p.slug
          ? `https://alwifuad.vercel.app/projects/${p.slug}`
          : "";
        const metaParts = [
          p.featured ? "Featured on Homepage" : "All Projects Directory",
          p.year ? `Year: ${p.year}` : "",
          p.role ? `Role: ${p.role}` : "",
          p.duration ? `Duration: ${p.duration}` : "",
          p.categories?.length ? `Categories: ${p.categories.join(", ")}` : "",
          p.technologies?.length ? `Tech/Tools: ${p.technologies.join(", ")}` : "",
          pageUrl ? `Case Study URL: ${pageUrl}` : "",
          p.demoUrl ? `Live Demo: ${p.demoUrl}` : "",
          p.githubUrl ? `GitHub: ${p.githubUrl}` : "",
        ]
          .filter(Boolean)
          .join(" | ");

        const studyCaseDigest = extractStudyCaseSummary(p.studyCase);

        return [
          `${idx + 1}. PROJECT: ${p.title}`,
          `   Meta: ${metaParts}`,
          p.shortDescription ? `   Summary: ${p.shortDescription}` : "",
          studyCaseDigest ? `   Full Case Study Details: ${studyCaseDigest}` : "",
        ]
          .filter(Boolean)
          .join("\n");
      });

      sections.push(
        `=== PROJECTS & CASE STUDIES (ON /#selected-work & /projects) ===\n${projLines.join("\n\n")}`,
      );
    }

    // 4. CAPABILITIES & TOOLKIT (SKILLS)
    if (skillCategories.length > 0) {
      const skillLines = skillCategories.map((cat) => {
        const core = cat.skills
          .filter((s) => s.highlight)
          .map((s) => s.name)
          .join(", ");
        const others = cat.skills
          .filter((s) => !s.highlight)
          .map((s) => s.name)
          .join(", ");
        return `- ${cat.title}${cat.subtitle ? ` (${cat.subtitle})` : ""}: ${[
          core ? `Primary/Highlighted: [${core}]` : "",
          others ? `Additional: [${others}]` : "",
        ]
          .filter(Boolean)
          .join("; ")}`;
      });
      sections.push(
        `=== CAPABILITIES & TOOLKIT (ON /#skills) ===\n${skillLines.join("\n")}`,
      );
    }

    // 5. ACADEMIC EDUCATION & MILESTONES
    if (
      eduAndAch.education.length > 0 ||
      eduAndAch.achievements.length > 0
    ) {
      const eduLines = eduAndAch.education.map(
        (ed) =>
          `- ${ed.degree} at ${ed.institution} (${ed.period})${
            ed.gpa ? `, GPA: ${ed.gpa}` : ""
          }. Highlights: ${(ed.highlights || []).join("; ")}`,
      );
      const achLines = eduAndAch.achievements.map(
        (ac) =>
          `- ${ac.title} (${ac.organization}${ac.year ? `, ${ac.year}` : ""}${
            ac.badge ? ` — ${ac.badge}` : ""
          }): ${ac.description || ""}`,
      );
      sections.push(
        [
          "=== EDUCATION & MILESTONES (ON /#education) ===",
          ...eduLines,
          ...achLines,
        ].join("\n"),
      );
    }

    // 6. CERTIFICATE ARCHIVE
    if (certCollections.length > 0) {
      const totalCerts = certCollections.reduce(
        (acc, c) => acc + c.certificates.length,
        0,
      );
      const certLines = certCollections.map((col) => {
        const titles = col.certificates
          .map((cert) =>
            `${cert.title}${cert.issueDate ? ` (${cert.issueDate})` : ""}`,
          )
          .join("; ");
        return `- ${col.title} (${col.certificates.length} certificates): ${titles}`;
      });
      sections.push(
        `=== VERIFIED CERTIFICATES (${totalCerts} TOTAL, ON /#certificates & https://alwifuad.vercel.app/certificates) ===\n${certLines.join("\n")}`,
      );
    }

    // 7. TESTIMONIALS
    if (testimonials.length > 0) {
      const testLines = testimonials.map(
        (t) =>
          `- ${t.name} (${t.role}${t.company ? `, ${t.company}` : ""}${
            t.relationship ? ` — ${t.relationship}` : ""
          }): "${t.content}"`,
      );
      sections.push(
        `=== TESTIMONIALS (ON /#testimonials) ===\n${testLines.join("\n")}`,
      );
    }

    // 8. WRITING / MEDIUM ARTICLES
    if (articles.length > 0) {
      const artLines = articles.map(
        (a) =>
          `- "${a.title}" (${a.category || "Medium"}${
            a.publishedAt ? `, ${a.publishedAt}` : ""
          }): ${a.description || ""} — Link: ${a.mediumUrl}`,
      );
      sections.push(
        `=== ARTICLES & WRITING (ON /#writing) ===\n${artLines.join("\n")}`,
      );
    }

    // 9. MOMENTS & ACTIVITIES DOCUMENTATION
    if (documentation.length > 0) {
      const docLines = documentation.map(
        (d) =>
          `- ${d.title} [${d.category}, ${d.date}]: ${d.description}`,
      );
      sections.push(
        `=== ACTIVITIES & DOCUMENTATION (ON /#documentation) ===\n${docLines.join("\n")}`,
      );
    }

    const compiled = sections.join("\n\n");
    cachedSnapshot = {
      text: compiled,
      expiresAt: now + 60_000, // Auto-refreshes every 60 seconds!
    };
    return compiled;
  } catch (err) {
    console.error("Failed to build live website knowledge:", err);
    return "";
  }
}
