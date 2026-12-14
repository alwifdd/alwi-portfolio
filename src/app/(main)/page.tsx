import HeroSection from "../../components/HeroSection";
import RecentWorkSection from "../../components/RecentWorkSection";
import SkillsSection from "../../components/SkillsSection";
import ExperienceSection from "../../components/ExperienceSection";
import EducationAchievementsSection from "../../components/EducationAchievementsSection";
import CertificateSection from "../../components/CertificateSection";
import TestimonialsSection from "../../components/TestimonialsSection";
import ArticlesSection from "../../components/ArticlesSection";
import DocumentationSection from "../../components/DocumentationSection";
import AIChatWidget from "../../components/AIChat/AIChatWidget";

import {
  getArticles,
  getCertificateCollections,
  getDocumentation,
  getEducationAndAchievements,
  getSiteSettings,
  getSkillCategories,
  getTestimonials,
} from "@/sanity/lib/portfolioData";

export default async function Home() {
  const [
    settings,
    skills,
    eduAndAch,
    certificateCollections,
    testimonials,
    articles,
    documentation,
  ] = await Promise.all([
    getSiteSettings(),
    getSkillCategories(),
    getEducationAndAchievements(),
    getCertificateCollections(),
    getTestimonials(),
    getArticles(),
    getDocumentation(),
  ]);

  const sameAsUrls = settings.socialLinks
    .map((link) => link.url)
    .filter((url) => url.startsWith("http"));

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://alwifuad.vercel.app/#website",
        url: "https://alwifuad.vercel.app/",
        name: settings.seoTitle || "Moh Alwi Fuad | Portfolio",
        description:
          settings.seoDescription ||
          "Portfolio of Moh Alwi Fuad showcasing projects and experience in quality assurance, data, artificial intelligence, machine learning, web development, and UI/UX.",
        inLanguage: "en",
      },
      {
        "@type": "Person",
        "@id": "https://alwifuad.vercel.app/#person",
        name: settings.fullName || "Moh Alwi Fuad",
        url: "https://alwifuad.vercel.app/",
        jobTitle: settings.roleBadge || "Quality Assurance & Product Enthusiast",
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: eduAndAch.education[0]?.institution || "Universitas Gunadarma",
        },
        sameAs:
          sameAsUrls.length > 0
            ? sameAsUrls
            : [
                "https://www.linkedin.com/in/mohalwifuad/",
                "https://github.com/alwifdd",
              ],
        knowsAbout: [
          "Quality Assurance",
          "Software Testing",
          "Data Analysis",
          "Artificial Intelligence",
          "Machine Learning",
          "Web Development",
          "UI/UX Design",
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. Hero & Personal Intro */}
      <HeroSection settings={settings} />

      {/* 2. Selected Work / Featured Case Studies */}
      {settings.showProjectsSection && (
        <RecentWorkSection
          heading={settings.projectsHeading}
          subtitle={settings.projectsSubtitle}
        />
      )}

      {/* 3. Capabilities & Toolkit */}
      {settings.showSkillsSection && (
        <SkillsSection
          heading={settings.skillsHeading}
          subtitle={settings.skillsSubtitle}
          categories={skills}
        />
      )}

      {/* 4. Professional Experience Timeline */}
      {settings.showExperienceSection && (
        <ExperienceSection
          heading={settings.experienceHeading}
          subtitle={settings.experienceSubtitle}
        />
      )}

      {/* 5. Academic Foundation & Milestones */}
      {settings.showEducationAndAchievementsSection && (
        <EducationAchievementsSection
          heading={settings.educationHeading}
          subtitle={settings.educationSubtitle}
          education={eduAndAch.education}
          achievements={eduAndAch.achievements}
        />
      )}

      {/* 6. Certificate Archive — Stacked Provider Collections */}
      {settings.showCertificatesSection && (
        <CertificateSection
          collections={certificateCollections}
          heading={settings.certificatesHeading}
          subtitle={settings.certificatesSubtitle}
          showAllPageLink={true}
        />
      )}

      {/* 7. Testimonials (Auto-shows when visible items exist in Sanity CMS) */}
      {settings.showTestimonialsSection && testimonials.length > 0 && (
        <TestimonialsSection
          heading={settings.testimonialsHeading}
          subtitle={settings.testimonialsSubtitle}
          testimonials={testimonials}
        />
      )}

      {/* 8. Writing & Articles */}
      {settings.showArticlesSection && articles.length > 0 && (
        <ArticlesSection
          articles={articles}
          heading={settings.articlesHeading}
          subtitle={settings.articlesSubtitle}
        />
      )}

      {/* 9. Moments & Activities Documentation */}
      {settings.showDocumentationSection && documentation.length > 0 && (
        <DocumentationSection
          items={documentation}
          heading={settings.documentationHeading}
          subtitle={settings.documentationSubtitle}
        />
      )}

      {/* Floating AI Assistant */}
      <AIChatWidget />
    </>
  );
}
