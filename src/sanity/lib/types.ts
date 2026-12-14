// src/sanity/lib/types.ts

export interface HeroStatItem {
  _key?: string;
  value: string;
  label: string;
}

export interface SocialLinkItem {
  _key?: string;
  platform:
    | "email"
    | "linkedin"
    | "github"
    | "instagram"
    | "medium"
    | "twitter"
    | "whatsapp"
    | "youtube"
    | "website";
  label: string;
  url: string;
  visible?: boolean;
}

export interface FooterQuickLinkItem {
  _key?: string;
  label: string;
  href: string;
  openInNewTab?: boolean;
  visible?: boolean;
}

export interface SiteSettingsData {
  greeting: string;
  nameHighlight: string;
  fullName: string;
  roleBadge: string;
  heroDescription: string;
  heroMicrocopy: string;
  showAvailability: boolean;
  isAvailable: boolean;
  availabilityText: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  heroStats: HeroStatItem[];

  logoText: string;
  cvUrl: string;
  cvButtonLabel: string;

  showSkillsSection: boolean;
  skillsHeading: string;
  skillsSubtitle: string;

  showProjectsSection: boolean;
  projectsHeading: string;
  projectsSubtitle: string;

  showExperienceSection: boolean;
  experienceHeading: string;
  experienceSubtitle: string;

  showEducationAndAchievementsSection: boolean;
  educationHeading: string;
  educationSubtitle: string;

  showCertificatesSection: boolean;
  certificatesHeading: string;
  certificatesSubtitle: string;

  showTestimonialsSection: boolean;
  testimonialsHeading: string;
  testimonialsSubtitle: string;

  showArticlesSection: boolean;
  articlesHeading: string;
  articlesSubtitle: string;

  showDocumentationSection: boolean;
  documentationHeading: string;
  documentationSubtitle: string;

  showFooterSection: boolean;
  contactEyebrow: string;
  footerHeadline: string;
  footerSubtitle: string;
  email: string;
  footerEmailButtonLabel?: string;
  showCopyEmailButton: boolean;
  copyEmailLabel: string;
  copiedEmailLabel: string;
  footerConnectHeading: string;
  footerQuickLinksHeading: string;
  footerQuickLinks: FooterQuickLinkItem[];
  location: string;
  socialLinks: SocialLinkItem[];
  copyrightText: string;

  aiExtraKnowledge?: string;
  seoTitle?: string;
  seoDescription?: string;
  ogImageUrl?: string;
}

export interface SkillTagItem {
  _key: string;
  name: string;
  iconUrl?: string;
  highlight?: boolean;
}

export interface SkillCategoryItem {
  id: string;
  title: string;
  subtitle?: string;
  categoryKey: "qa" | "data" | "web" | "design" | "cloud" | "collab";
  skills: SkillTagItem[];
}

export interface EducationViewItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
  gpa?: string;
  location?: string;
  institutionUrl?: string;
  logoUrl?: string;
  highlights: string[];
}

export interface AchievementViewItem {
  id: string;
  title: string;
  organization: string;
  year?: string;
  badge?: string;
  description?: string;
  proofUrl?: string;
}

export interface CertificateViewItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  imageUrl: string;
  imageAlt?: string;
  credentialId?: string;
  credentialUrl?: string;
  skills?: string[];
  featuredInStack?: boolean;
}

export interface CertificateCollectionViewItem {
  id: string;
  slug: string;
  title: string;
  issuerLabel?: string;
  description?: string;
  providerLogoUrl?: string;
  accentColor: string;
  issuerWebsite?: string;
  certificates: CertificateViewItem[];
}

export interface DocumentationViewItem {
  id: string;
  title: string;
  category: string;
  date: string;
  imageUrl: string;
  imageAlt?: string;
  description?: string;
}

export interface TestimonialViewItem {
  id: string;
  name: string;
  role: string;
  company?: string;
  relationship?: string;
  avatarUrl?: string;
  headline?: string;
  content: string;
  profileUrl?: string;
}

export interface ArticleViewItem {
  _id: string;
  title: string;
  description: string;
  publishedAt: string;
  readTime?: string;
  mediumUrl: string;
  category?: string;
  thumbnailUrl: string;
  thumbnailAlt?: string;
}
