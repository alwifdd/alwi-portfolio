import type { Metadata } from "next";
import Layout from "@/components/Layout";
import CertificatesDirectoryClient from "@/components/CertificatesDirectoryClient";
import {
  getArticles,
  getCertificateCollections,
  getSiteSettings,
  getTestimonials,
} from "@/sanity/lib/portfolioData";

export const metadata: Metadata = {
  title: "Certificate Archive",
  description:
    "Browse verified certifications and credentials earned by Moh Alwi Fuad across Dicoding Indonesia, Alibaba Cloud Academy, Universitas Gunadarma, Google Developer, and Komdigi.",
  alternates: {
    canonical: "/certificates",
  },
};

export default async function CertificatesPage() {
  const [collections, settings, testimonials, articles] = await Promise.all([
    getCertificateCollections(),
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
      <CertificatesDirectoryClient collections={collections} />
    </Layout>
  );
}
