import type { Metadata } from "next";
import Layout from "@/components/Layout";
import AllProjectsClient from "@/components/AllProjectsClient";
import { client } from "@/sanity/lib/client";
import { allProjectsQuery } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import {
  getArticles,
  getSiteSettings,
  getTestimonials,
} from "@/sanity/lib/portfolioData";

export const metadata: Metadata = {
  title: "All Projects",
  description:
    "Explore case studies and projects built by Moh Alwi Fuad across Quality Assurance, AI/ML, Data Science, Web Development, and UI/UX Design.",
  alternates: {
    canonical: "/projects",
  },
};

interface SanityProject {
  _id: string;
  title: string;
  slug?: string;
  shortDescription?: string;
  categories?: string[];
  year?: string;
  role?: string;
  thumbnail?: Parameters<typeof urlFor>[0];
  cardColor?: string | null;
  cardBackgroundColor?: string | null;
  technologies?: string[];
  techs?: string[];
}

export interface ProjectCardItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  categories: string[];
  year?: string;
  role?: string;
  thumbnail: string;
  cardColor: string;
  technologies: string[];
}

async function getProjects(): Promise<ProjectCardItem[]> {
  try {
    const projects = await client.fetch<SanityProject[]>(
      allProjectsQuery,
      {},
      { next: { revalidate: 60 } },
    );

    return (projects ?? [])
      .filter((project) => Boolean(project.slug))
      .map((project) => ({
        id: project._id,
        title: project.title,
        slug: project.slug!,
        description: project.shortDescription ?? "",
        categories: project.categories ?? [],
        year: project.year,
        role: project.role,
        thumbnail: project.thumbnail
          ? urlFor(project.thumbnail).width(1200).quality(90).url()
          : "",
        cardColor:
          project.cardColor || project.cardBackgroundColor || "#38bdf8",
        technologies: project.technologies ?? project.techs ?? [],
      }));
  } catch (error) {
    console.error("Failed to fetch all projects from Sanity:", error);
    return [];
  }
}

export default async function ProjectsPage() {
  const [projects, settings, testimonials, articles] = await Promise.all([
    getProjects(),
    getSiteSettings(),
    getTestimonials(),
    getArticles(),
  ]);

  return (
    <Layout
      settings={settings}
      hasTestimonials={
        settings.showTestimonialsSection && testimonials.length > 0
      }
      hasArticles={settings.showArticlesSection && articles.length > 0}
    >
      <AllProjectsClient projects={projects} />
    </Layout>
  );
}
