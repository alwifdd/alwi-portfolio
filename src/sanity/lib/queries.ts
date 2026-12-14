// src/sanity/lib/queries.ts

// =====================================================
// SITE SETTINGS SINGLETON
// =====================================================

export const siteSettingsQuery = `
  *[_type == "siteSettings" && _id == "siteSettings"][0] {
    greeting,
    nameHighlight,
    fullName,
    roleBadge,
    heroDescription,
    heroMicrocopy,
    showAvailability,
    isAvailable,
    availabilityText,
    primaryCtaLabel,
    secondaryCtaLabel,
    heroStats[] {
      _key,
      value,
      label
    },
    logoText,
    "cvFileUrl": cvFile.asset->url,
    "cvFileName": coalesce(cvDownloadFileName, cvFile.asset->originalFilename),
    cvExternalUrl,
    cvButtonLabel,
    showSkillsSection,
    skillsHeading,
    skillsSubtitle,
    showProjectsSection,
    projectsHeading,
    projectsSubtitle,
    showExperienceSection,
    experienceHeading,
    experienceSubtitle,
    showEducationAndAchievementsSection,
    educationHeading,
    educationSubtitle,
    showCertificatesSection,
    certificatesHeading,
    certificatesSubtitle,
    showTestimonialsSection,
    testimonialsHeading,
    testimonialsSubtitle,
    showArticlesSection,
    articlesHeading,
    articlesSubtitle,
    showDocumentationSection,
    documentationHeading,
    documentationSubtitle,
    showFooterSection,
    contactEyebrow,
    footerHeadline,
    footerSubtitle,
    email,
    footerEmailButtonLabel,
    showCopyEmailButton,
    copyEmailLabel,
    copiedEmailLabel,
    footerConnectHeading,
    footerQuickLinksHeading,
    footerQuickLinks[] {
      _key,
      label,
      href,
      openInNewTab,
      visible
    },
    location,
    socialLinks[] {
      _key,
      platform,
      label,
      url,
      visible
    },
    copyrightText,
    aiExtraKnowledge,
    seoTitle,
    seoDescription,
    "ogImageUrl": ogImage.asset->url
  }
`;

// =====================================================
// SELECTED WORK — HOMEPAGE
// =====================================================

export const featuredProjectsQuery = `
  *[
    _type == "project" &&
    visible != false &&
    featured == true
  ]
  | order(order asc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    shortDescription,
    categories,
    year,
    role,
    duration,
    thumbnail,
    cardBackgroundColor,
    "cardColor": coalesce(cardBackgroundColor.hex, cardBackgroundColor),
    technologies,
    "techs": technologies,
    githubUrl,
    demoUrl,
    featured,
    visible,
    order
  }
`;

// =====================================================
// ALL PROJECTS — /projects
// =====================================================

export const allProjectsQuery = `
  *[
    _type == "project" &&
    visible != false
  ]
  | order(order asc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    shortDescription,
    categories,
    year,
    role,
    duration,
    thumbnail,
    cardBackgroundColor,
    "cardColor": coalesce(cardBackgroundColor.hex, cardBackgroundColor),
    technologies,
    "techs": technologies,
    githubUrl,
    demoUrl,
    featured,
    visible,
    order
  }
`;

// =====================================================
// PROJECT DETAIL — /projects/[slug]
// =====================================================

export const projectBySlugQuery = `
  *[
    _type == "project" &&
    slug.current == $slug &&
    visible != false
  ][0] {
    _id,
    title,
    "slug": slug.current,
    shortDescription,
    category,
    categories,
    year,
    role,
    duration,
    thumbnail,
    cardBackgroundColor,
    "cardColor": coalesce(cardBackgroundColor.hex, cardBackgroundColor),
    technologies,
    "techs": technologies,
    githubUrl,
    demoUrl,
    featured,
    visible,
    order,
    studyCase
  }
`;

// =====================================================
// EXPERIENCE
// =====================================================

export const experiencesQuery = `
  *[
    _type == "experience" &&
    visible != false
  ]
  | order(
      isCurrent desc,
      coalesce(order, 100) asc,
      endDate desc,
      startDate desc
    ) {
      _id,
      companyName,
      title,
      type,
      logo,
      detailLogo,
      startDate,
      endDate,
      isCurrent,
      description,
      companyUrl,
      order
  }
`;

// =====================================================
// SKILLS & TECH STACK
// =====================================================

export const skillCategoriesQuery = `
  *[
    _type == "skillCategory" &&
    visible != false
  ]
  | order(coalesce(order, 100) asc, _createdAt asc) {
    _id,
    title,
    subtitle,
    categoryKey,
    skills[] {
      _key,
      name,
      highlight,
      "iconUrl": icon.asset->url
    }
  }
`;

// =====================================================
// EDUCATION & ACHIEVEMENTS
// =====================================================

export const educationQuery = `
  *[
    _type == "education" &&
    visible != false
  ]
  | order(coalesce(order, 100) asc, _createdAt desc) {
    _id,
    institution,
    degree,
    period,
    gpa,
    location,
    institutionUrl,
    logo,
    highlights
  }
`;

export const achievementsQuery = `
  *[
    _type == "achievement" &&
    visible != false
  ]
  | order(coalesce(order, 100) asc, _createdAt desc) {
    _id,
    title,
    organization,
    year,
    badge,
    description,
    proofUrl
  }
`;

// =====================================================
// CERTIFICATE COLLECTIONS & CERTIFICATES
// =====================================================

export const certificateCollectionsQuery = `
  *[
    _type == "certificateCollection" &&
    visible != false
  ]
  | order(coalesce(order, 100) asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    issuerLabel,
    description,
    "accentColor": coalesce(accentColor.hex, accentColor),
    issuerWebsite,
    providerLogo,
    "certificates": *[
      _type == "certificate" &&
      visible != false &&
      references(^._id)
    ] | order(featuredInStack desc, coalesce(order, 100) asc, _createdAt desc) {
      _id,
      title,
      issueDate,
      credentialId,
      credentialUrl,
      skills,
      featuredInStack,
      image,
      "imageAlt": image.alt
    }
  }
`;

// =====================================================
// ARTICLES
// =====================================================

export const articlesQuery = `
  *[
    _type == "article" &&
    visible != false
  ]
  | order(coalesce(order, 100) asc, publishedAt desc) {
    _id,
    title,
    description,
    publishedAt,
    readTime,
    mediumUrl,
    category,
    "thumbnailUrl": thumbnail.asset->url,
    "thumbnailAlt": thumbnail.alt
  }
`;

// =====================================================
// DOCUMENTATION
// =====================================================

export const documentationQuery = `
  *[
    _type == "documentation" &&
    visible != false
  ]
  | order(coalesce(order, 100) asc, _createdAt desc) {
    _id,
    title,
    category,
    date,
    description,
    image,
    "imageAlt": image.alt
  }
`;

// =====================================================
// TESTIMONIALS
// =====================================================

export const testimonialsQuery = `
  *[
    _type == "testimonial" &&
    visible != false
  ]
  | order(coalesce(order, 100) asc, _createdAt desc) {
    _id,
    name,
    role,
    company,
    relationship,
    headline,
    content,
    profileUrl,
    avatar
  }
`;
