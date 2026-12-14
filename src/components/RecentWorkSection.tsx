import { client } from "@/sanity/lib/client";
import { featuredProjectsQuery } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";

import { projects as localProjects, type ProjectItem } from "../data/projects";
import RecentWorkSectionClient from "./RecentWorkSectionClient";

interface SanityProject {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  categories?: string[];
  year?: string;
  role?: string;
  thumbnail?: unknown;
  cardColor?: string | null;
  cardBackgroundColor?: string | null;
  technologies?: string[];
  githubUrl?: string | null;
  demoUrl?: string | null;
  order?: number;
}

export interface EnhancedProjectItem extends ProjectItem {
  categories?: string[];
  year?: string;
  role?: string;
}

const patternBg =
  "data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' preserveAspectRatio='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0,0 L0,100 L100,100 L100,0 C75,25 25,25 0,0 Z' fill='rgba(255,255,255,0.18)' /%3E%3C/svg%3E";

async function getHomepageProjects(): Promise<EnhancedProjectItem[]> {
  try {
    const sanityProjects = await client.fetch<SanityProject[]>(
      featuredProjectsQuery,
      {},
      { next: { revalidate: 60 } },
    );

    const convertedSanityProjects: EnhancedProjectItem[] = sanityProjects
      .filter((project) => Boolean(project.slug))
      .map((project, index) => ({
        id: 1000 + index,
        name: project.title,
        description: project.shortDescription,
        categories: project.categories ?? [],
        year: project.year,
        role: project.role,
        technologies: project.technologies ?? [],
        studyCaseLink: `/projects/${project.slug}`,
        githubLink: project.githubUrl ?? undefined,
        demoLink: project.demoUrl ?? undefined,
        mockupType: "desktop",
        screenshots: project.thumbnail
          ? [urlFor(project.thumbnail).width(1200).quality(90).url()]
          : [],
        bgColor:
          project.cardColor || project.cardBackgroundColor || "#38bdf8",
        patternBg,
      }));

    const sanityLinks = new Set(
      convertedSanityProjects.map((project) => project.studyCaseLink),
    );

    const remainingLocalProjects = localProjects.filter(
      (project) => !sanityLinks.has(project.studyCaseLink),
    );

    return [...convertedSanityProjects, ...remainingLocalProjects].slice(0, 4);
  } catch (error) {
    console.error("Failed to fetch projects from Sanity:", error);
    return localProjects.slice(0, 4);
  }
}

interface RecentWorkSectionProps {
  heading?: string;
  subtitle?: string;
}

export default async function RecentWorkSection({
  heading = "Selected Work",
  subtitle = "Case studies spanning Quality Assurance, machine learning research, web applications, and product design.",
}: RecentWorkSectionProps) {
  const projects = await getHomepageProjects();

  return (
    <RecentWorkSectionClient
      projects={projects}
      heading={heading}
      subtitle={subtitle}
    />
  );
}
