// src/sanity/lib/portfolioData.ts
import { cache } from "react";
import { client } from "./client";
import { urlFor } from "./image";
import {
  achievementsQuery,
  articlesQuery,
  certificateCollectionsQuery,
  documentationQuery,
  educationQuery,
  siteSettingsQuery,
  skillCategoriesQuery,
  testimonialsQuery,
} from "./queries";
import type {
  AchievementViewItem,
  ArticleViewItem,
  CertificateCollectionViewItem,
  DocumentationViewItem,
  EducationViewItem,
  FooterQuickLinkItem,
  SiteSettingsData,
  SkillCategoryItem,
  SocialLinkItem,
  TestimonialViewItem,
} from "./types";
import {
  certificateCollectionsMeta,
  certificates as localCertificates,
} from "@/data/certificates";
import { documentation as localDocumentation } from "@/data/documentation";

type SanityImageSource = Parameters<typeof urlFor>[0];

const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    _key: "email",
    platform: "email",
    label: "Email",
    url: "mailto:alwifdd@gmail.com",
    visible: true,
  },
  {
    _key: "linkedin",
    platform: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/mohalwifuad/",
    visible: true,
  },
  {
    _key: "github",
    platform: "github",
    label: "GitHub",
    url: "https://github.com/alwifdd",
    visible: true,
  },
  {
    _key: "instagram",
    platform: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/alwidjayaa",
    visible: true,
  },
];

const DEFAULT_FOOTER_QUICK_LINKS: FooterQuickLinkItem[] = [
  {
    _key: "ql-work",
    label: "Selected Work",
    href: "/#selected-work",
    openInNewTab: false,
    visible: true,
  },
  {
    _key: "ql-projects",
    label: "All Projects",
    href: "/projects",
    openInNewTab: false,
    visible: true,
  },
  {
    _key: "ql-skills",
    label: "Toolkit",
    href: "/#skills",
    openInNewTab: false,
    visible: true,
  },
  {
    _key: "ql-experience",
    label: "Experience",
    href: "/#experience",
    openInNewTab: false,
    visible: true,
  },
  {
    _key: "ql-certificates",
    label: "Certificates",
    href: "/certificates",
    openInNewTab: false,
    visible: true,
  },
  {
    _key: "ql-cv",
    label: "Download CV",
    href: "/cv",
    openInNewTab: false,
    visible: true,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  greeting: "Hello, I'm",
  nameHighlight: "Alwi",
  fullName: "Moh Alwi Fuad",
  roleBadge: "Quality Assurance · Data & AI · Web & Product Design",
  heroDescription:
    "I'm an Information Systems graduate who loves making sure digital products actually work the way they should. I focus on Quality Assurance — testing, hunting bugs, and making sure every feature feels solid before it reaches users. :P",
  heroMicrocopy: "Glad you're here — enjoy exploring ^^",
  showAvailability: false,
  isAvailable: true,
  availabilityText: "",
  primaryCtaLabel: "Explore Selected Work",
  secondaryCtaLabel: "Let's Connect",
  heroStats: [],

  logoText: "A",
  cvUrl: "/CV_MOH ALWI FUAD.pdf",
  cvButtonLabel: "Download CV",

  showSkillsSection: true,
  skillsHeading: "Capabilities & Toolkit",
  skillsSubtitle:
    "Disciplines and tools I rely on to validate product quality, uncover insights from data, and build dependable web experiences.",

  showProjectsSection: true,
  projectsHeading: "Selected Work",
  projectsSubtitle:
    "Case studies across Quality Assurance, machine learning research, web engineering, and product design.",

  showExperienceSection: true,
  experienceHeading: "Experience",
  experienceSubtitle:
    "A timeline of the teams, internships, and intensive programs that shaped how I work, test, and learn.",

  showEducationAndAchievementsSection: true,
  educationHeading: "Academic Foundation & Milestones",
  educationSubtitle:
    "Formal Information Systems education paired with national scholarship cohorts, field research, and technical recognitions.",

  showCertificatesSection: true,
  certificatesHeading: "Certificate Archive",
  certificatesSubtitle:
    "Organized by issuing institution. Click any stacked provider card to browse all credentials and verification links.",

  showTestimonialsSection: true,
  testimonialsHeading: "Kind Words & Collaborations",
  testimonialsSubtitle:
    "Reflections from mentors, teammates, and collaborators I have worked with.",

  showArticlesSection: true,
  articlesHeading: "What I Read & Write",
  articlesSubtitle:
    "Notes, technical explorations, and stories I've been writing and learning along the way.",

  showDocumentationSection: true,
  documentationHeading: "Moments & Activities",
  documentationSubtitle:
    "Snapshots from speaking sessions, competitions, MC roles, and collaborative learning cohorts.",

  showFooterSection: true,
  contactEyebrow: "Let's Connect",
  footerHeadline: "Let's Build Something Together",
  footerSubtitle: "Reach out and tell me about your idea, product, or team :D",
  email: "alwifdd@gmail.com",
  footerEmailButtonLabel: "",
  showCopyEmailButton: true,
  copyEmailLabel: "Copy",
  copiedEmailLabel: "Copied",
  footerConnectHeading: "Connect",
  footerQuickLinksHeading: "Quick Jump",
  footerQuickLinks: DEFAULT_FOOTER_QUICK_LINKS,
  location: "Indonesia",
  socialLinks: DEFAULT_SOCIAL_LINKS,
  copyrightText: "Designed & Built by Moh Alwi Fuad",
};

const DEFAULT_SKILL_CATEGORIES: SkillCategoryItem[] = [
  {
    id: "fallback-qa",
    title: "Quality Assurance & Testing",
    subtitle:
      "Validating requirements, user flows, edge cases, and REST APIs before release.",
    categoryKey: "qa",
    skills: [
      { _key: "s1", name: "Manual & Functional Testing", highlight: true },
      { _key: "s2", name: "Test Scenarios & Test Cases", highlight: true },
      { _key: "s3", name: "API & Webhook Testing (Postman)", highlight: true },
      { _key: "s4", name: "User Acceptance Testing (UAT)", highlight: true },
      { _key: "s5", name: "Bug Reporting & Regression" },
      { _key: "s6", name: "URS & Requirement Validation" },
    ],
  },
  {
    id: "fallback-data",
    title: "Data Science & Machine Learning",
    subtitle:
      "Model evaluation, deep learning classification, and data-driven experimentation.",
    categoryKey: "data",
    skills: [
      { _key: "d1", name: "Python", highlight: true },
      { _key: "d2", name: "Machine Learning & Deep Learning", highlight: true },
      { _key: "d3", name: "Image Classification (CNN / Grad-CAM)" },
      { _key: "d4", name: "Data Analysis & Validation" },
      { _key: "d5", name: "NVIDIA DGX Environment" },
      { _key: "d6", name: "PostgreSQL & MySQL" },
    ],
  },
  {
    id: "fallback-web",
    title: "Web & Product Design",
    subtitle:
      "Designing intuitive interfaces and building modern responsive web applications.",
    categoryKey: "web",
    skills: [
      { _key: "w1", name: "Figma & Prototyping", highlight: true },
      { _key: "w2", name: "TypeScript & JavaScript", highlight: true },
      { _key: "w3", name: "React & Next.js", highlight: true },
      { _key: "w4", name: "Node.js & REST APIs" },
      { _key: "w5", name: "HTML5 & Modern CSS" },
      { _key: "w6", name: "Git & GitHub" },
    ],
  },
];

const DEFAULT_EDUCATION: EducationViewItem[] = [
  {
    id: "fallback-ug",
    institution: "Universitas Gunadarma",
    degree: "Bachelor of Information Systems (S1 Sistem Informasi)",
    period: "2022 — 2026",
    gpa: "GPA 3.86 / 4.00",
    location: "Indonesia",
    logoUrl: "/images/companies/praktikum.png",
    highlights: [
      "Advanced Practicum Assistant (NVIDIA DGX) mentoring students in machine learning and troubleshooting.",
      "Focused on software quality assurance, systems analysis, machine learning, and human-centered product design.",
      "Speaker & MC in academic Focus Group Discussions on applied machine learning optimization.",
    ],
  },
];

const DEFAULT_ACHIEVEMENTS: AchievementViewItem[] = [
  {
    id: "ach-1",
    title: "Selected from 60,000+ Applicants — DBS Foundation Coding Camp",
    organization: "DBS Foundation & Dicoding Indonesia",
    year: "2025",
    badge: "Capstone Score 91 · Distinguished Student",
    description:
      "Completed intensive Full-Stack Web Developer track and built an ML-powered university major recommendation capstone, recognized for top consultation & ILT engagement.",
  },
  {
    id: "ach-2",
    title: "Alibaba Cloud Certified Associate (ACA) & Digital Talent Scholarship",
    organization: "Komdigi (DTS) & Alibaba Cloud Academy",
    year: "2024",
    badge: "Final Score 91.7 · 14 Cloud Credentials",
    description:
      "Mastered cloud infrastructure, VPC networking, load balancers, ECS, OSS, and RDS with official ACA certification.",
  },
  {
    id: "ach-3",
    title: "Field Research & UAT Synthesis with 100+ Pharmacy Staff & Users",
    organization: "Kimia Farma Digital Channel Internship",
    year: "2025",
    badge: "100+ Users Evaluated",
    description:
      "Gathered real-world usability and functional feedback on Kimia Farma Mobile, translating insights into URS specs and validated Figma prototypes.",
  },
  {
    id: "ach-4",
    title: "FGD Speaker on Machine Learning Optimization in Medical Diagnosis",
    organization: "Advanced Practicum DGX — Universitas Gunadarma",
    year: "2025",
    badge: "Research Speaker & DGX Assistant",
    description:
      "Presented research on Heart Failure Classification using SVM and Firefly Algorithm Optimization at Gunadarma University.",
  },
];

function getFallbackCertificateCollections(): CertificateCollectionViewItem[] {
  return certificateCollectionsMeta.map((col) => {
    const matching = localCertificates
      .filter((item) => item.collectionSlug === col.slug)
      .map((item) => ({
        id: `local-cert-${item.id}`,
        title: item.name,
        issuer: item.issuer,
        issueDate: item.issueDate,
        imageUrl: item.image,
        imageAlt: item.name,
        credentialId: item.credentialId,
        credentialUrl: item.credentialUrl,
        skills: item.skills,
        featuredInStack: item.featuredInStack,
      }));

    return {
      id: `local-col-${col.slug}`,
      slug: col.slug,
      title: col.title,
      issuerLabel: col.issuerLabel,
      description: col.description,
      providerLogoUrl: col.providerLogo,
      accentColor: col.accentColor,
      issuerWebsite: col.issuerWebsite,
      certificates: matching,
    };
  });
}

function getFallbackDocumentation(): DocumentationViewItem[] {
  return localDocumentation.map((doc) => ({
    id: `local-doc-${doc.id}`,
    title: doc.title,
    category: doc.category,
    date: doc.date,
    imageUrl: doc.image,
    imageAlt: doc.title,
    description: doc.description,
  }));
}

interface RawSiteSettings extends Partial<SiteSettingsData> {
  cvFileUrl?: string | null;
  cvFileName?: string | null;
  cvExternalUrl?: string | null;
}

export function buildSanityCvDownloadUrl(
  cvFileUrl?: string | null,
  cvFileName?: string | null,
): string | null {
  if (!cvFileUrl) return null;
  const rawName = (cvFileName || "CV_Moh_Alwi_Fuad.pdf").trim();
  const sanitized =
    rawName.replace(/[^a-zA-Z0-9._ -]/g, "").trim() || "CV_Moh_Alwi_Fuad.pdf";
  const finalName = sanitized.toLowerCase().endsWith(".pdf")
    ? sanitized
    : `${sanitized}.pdf`;
  const separator = cvFileUrl.includes("?") ? "&" : "?";
  return `${cvFileUrl}${separator}dl=${encodeURIComponent(finalName)}`;
}

export const getSiteSettings = cache(async (): Promise<SiteSettingsData> => {
  try {
    const raw = await client.fetch<RawSiteSettings | null>(
      siteSettingsQuery,
      {},
      { next: { revalidate: 15 } },
    );

    if (!raw) {
      return DEFAULT_SITE_SETTINGS;
    }

    const activeSocials = Array.isArray(raw.socialLinks)
      ? raw.socialLinks.filter((s) => s.visible !== false && Boolean(s.url))
      : [];

    const hasConfiguredQuickLinks = Array.isArray(raw.footerQuickLinks);
    const activeQuickLinks = hasConfiguredQuickLinks
      ? raw.footerQuickLinks!.filter(
          (q) => q.visible !== false && Boolean(q.label) && Boolean(q.href),
        )
      : DEFAULT_FOOTER_QUICK_LINKS;

    const sanityCvDownloadUrl = buildSanityCvDownloadUrl(
      raw.cvFileUrl,
      raw.cvFileName,
    );

    return {
      ...DEFAULT_SITE_SETTINGS,
      ...Object.fromEntries(
        Object.entries(raw).filter(([, v]) => v !== null && v !== undefined),
      ),
      cvUrl:
        sanityCvDownloadUrl ||
        raw.cvExternalUrl ||
        DEFAULT_SITE_SETTINGS.cvUrl,
      heroStats:
        Array.isArray(raw.heroStats) && raw.heroStats.length > 0
          ? raw.heroStats
          : DEFAULT_SITE_SETTINGS.heroStats,
      socialLinks:
        Array.isArray(raw.socialLinks)
          ? activeSocials
          : DEFAULT_SITE_SETTINGS.socialLinks,
      footerQuickLinks:
        hasConfiguredQuickLinks && raw.footerQuickLinks!.length > 0
          ? activeQuickLinks
          : DEFAULT_FOOTER_QUICK_LINKS,
    };
  } catch (error) {
    console.error("Failed to fetch siteSettings from Sanity:", error);
    return DEFAULT_SITE_SETTINGS;
  }
});

export const getSkillCategories = cache(
  async (): Promise<SkillCategoryItem[]> => {
    try {
      const raw = await client.fetch<
        Array<{
          _id: string;
          title: string;
          subtitle?: string;
          categoryKey?: SkillCategoryItem["categoryKey"];
          skills?: SkillCategoryItem["skills"];
        }>
      >(skillCategoriesQuery, {}, { next: { revalidate: 60 } });

      if (!raw || raw.length === 0) {
        return DEFAULT_SKILL_CATEGORIES;
      }

      return raw.map((item) => ({
        id: item._id,
        title: item.title,
        subtitle: item.subtitle,
        categoryKey: item.categoryKey || "qa",
        skills: (item.skills ?? []).map((s, idx) => ({
          _key: s._key || `${item._id}-${idx}`,
          name: s.name,
          iconUrl: s.iconUrl,
          highlight: s.highlight,
        })),
      }));
    } catch (error) {
      console.error("Failed to fetch skillCategories from Sanity:", error);
      return DEFAULT_SKILL_CATEGORIES;
    }
  },
);

export const getEducationAndAchievements = cache(
  async (): Promise<{
    education: EducationViewItem[];
    achievements: AchievementViewItem[];
  }> => {
    try {
      const [rawEdu, rawAch] = await Promise.all([
        client.fetch<
          Array<{
            _id: string;
            institution: string;
            degree: string;
            period: string;
            gpa?: string;
            location?: string;
            institutionUrl?: string;
            logo?: SanityImageSource;
            highlights?: string[];
          }>
        >(educationQuery, {}, { next: { revalidate: 60 } }),
        client.fetch<
          Array<{
            _id: string;
            title: string;
            organization: string;
            year?: string;
            badge?: string;
            description?: string;
            proofUrl?: string;
          }>
        >(achievementsQuery, {}, { next: { revalidate: 60 } }),
      ]);

      const education: EducationViewItem[] =
        rawEdu && rawEdu.length > 0
          ? rawEdu.map((e) => ({
              id: e._id,
              institution: e.institution,
              degree: e.degree,
              period: e.period,
              gpa: e.gpa,
              location: e.location,
              institutionUrl: e.institutionUrl,
              logoUrl: e.logo
                ? urlFor(e.logo).width(240).height(240).fit("max").quality(90).url()
                : undefined,
              highlights: e.highlights ?? [],
            }))
          : DEFAULT_EDUCATION;

      const achievements: AchievementViewItem[] =
        rawAch && rawAch.length > 0
          ? rawAch.map((a) => ({
              id: a._id,
              title: a.title,
              organization: a.organization,
              year: a.year,
              badge: a.badge,
              description: a.description,
              proofUrl: a.proofUrl,
            }))
          : DEFAULT_ACHIEVEMENTS;

      return { education, achievements };
    } catch (error) {
      console.error(
        "Failed to fetch education/achievements from Sanity:",
        error,
      );
      return {
        education: DEFAULT_EDUCATION,
        achievements: DEFAULT_ACHIEVEMENTS,
      };
    }
  },
);

export const getCertificateCollections = cache(
  async (): Promise<CertificateCollectionViewItem[]> => {
    try {
      const raw = await client.fetch<
        Array<{
          _id: string;
          title: string;
          slug?: string;
          issuerLabel?: string;
          description?: string;
          accentColor?: string | null;
          issuerWebsite?: string | null;
          providerLogo?: SanityImageSource;
          certificates?: Array<{
            _id: string;
            title: string;
            issueDate: string;
            credentialId?: string;
            credentialUrl?: string;
            skills?: string[];
            featuredInStack?: boolean;
            image?: SanityImageSource;
            imageAlt?: string;
          }>;
        }>
      >(certificateCollectionsQuery, {}, { next: { revalidate: 60 } });

      if (!raw || raw.length === 0) {
        return getFallbackCertificateCollections();
      }

      const mapped = raw
        .map((col) => {
          const certs = (col.certificates ?? [])
            .filter((cert) => Boolean(cert.image))
            .map((cert) => ({
              id: cert._id,
              title: cert.title,
              issuer: col.title,
              issueDate: cert.issueDate,
              imageUrl: urlFor(cert.image!).width(1600).quality(92).url(),
              imageAlt: cert.imageAlt || cert.title,
              credentialId: cert.credentialId,
              credentialUrl: cert.credentialUrl,
              skills: cert.skills,
              featuredInStack: cert.featuredInStack,
            }));

          return {
            id: col._id,
            slug: col.slug || col._id,
            title: col.title,
            issuerLabel: col.issuerLabel,
            description: col.description,
            providerLogoUrl: col.providerLogo
              ? urlFor(col.providerLogo)
                  .width(200)
                  .height(200)
                  .fit("max")
                  .quality(90)
                  .url()
              : undefined,
            accentColor: col.accentColor || "#0284C7",
            issuerWebsite: col.issuerWebsite ?? undefined,
            certificates: certs,
          };
        })
        .filter((col) => col.certificates.length > 0);

      return mapped.length > 0 ? mapped : getFallbackCertificateCollections();
    } catch (error) {
      console.error(
        "Failed to fetch certificateCollections from Sanity:",
        error,
      );
      return getFallbackCertificateCollections();
    }
  },
);

export const getArticles = cache(async (): Promise<ArticleViewItem[]> => {
  try {
    const raw = await client.fetch<ArticleViewItem[]>(
      articlesQuery,
      {},
      { next: { revalidate: 60 } },
    );
    return (raw ?? []).filter((a) => Boolean(a.thumbnailUrl));
  } catch (error) {
    console.error("Failed to fetch articles from Sanity:", error);
    return [];
  }
});

export const getDocumentation = cache(
  async (): Promise<DocumentationViewItem[]> => {
    try {
      const raw = await client.fetch<
        Array<{
          _id: string;
          title: string;
          category: string;
          date: string;
          description?: string;
          image?: SanityImageSource;
          imageAlt?: string;
        }>
      >(documentationQuery, {}, { next: { revalidate: 60 } });

      if (!raw || raw.length === 0) {
        return getFallbackDocumentation();
      }

      const mapped = raw
        .filter((doc) => Boolean(doc.image))
        .map((doc) => ({
          id: doc._id,
          title: doc.title,
          category: doc.category,
          date: doc.date,
          imageUrl: urlFor(doc.image!).width(1400).quality(90).url(),
          imageAlt: doc.imageAlt || doc.title,
          description: doc.description,
        }));

      return mapped.length > 0 ? mapped : getFallbackDocumentation();
    } catch (error) {
      console.error("Failed to fetch documentation from Sanity:", error);
      return getFallbackDocumentation();
    }
  },
);

export const getTestimonials = cache(
  async (): Promise<TestimonialViewItem[]> => {
    try {
      const raw = await client.fetch<
        Array<{
          _id: string;
          name: string;
          role: string;
          company?: string;
          relationship?: string;
          headline?: string;
          content: string;
          profileUrl?: string;
          avatar?: SanityImageSource;
        }>
      >(testimonialsQuery, {}, { next: { revalidate: 60 } });

      if (!raw || raw.length === 0) {
        return [];
      }

      return raw.map((item) => ({
        id: item._id,
        name: item.name,
        role: item.role,
        company: item.company,
        relationship: item.relationship,
        headline: item.headline,
        content: item.content,
        profileUrl: item.profileUrl,
        avatarUrl: item.avatar
          ? urlFor(item.avatar)
              .width(200)
              .height(200)
              .fit("crop")
              .quality(90)
              .url()
          : undefined,
      }));
    } catch (error) {
      console.error("Failed to fetch testimonials from Sanity:", error);
      return [];
    }
  },
);
