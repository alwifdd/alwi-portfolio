// app/(main)/layout.tsx
import Layout from "../../components/Layout";
import {
  getArticles,
  getSiteSettings,
  getTestimonials,
} from "@/sanity/lib/portfolioData";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, testimonials, articles] = await Promise.all([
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
      {children}
    </Layout>
  );
}
