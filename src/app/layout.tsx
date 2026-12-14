// JANGAN HAPUS FILE INI
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteSettings } from "@/sanity/lib/portfolioData";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = "https://alwifuad.vercel.app";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const titleDefault = settings.seoTitle || "Moh Alwi Fuad | Portfolio";
  const description =
    settings.seoDescription ||
    "Portfolio of Moh Alwi Fuad, showcasing projects and experience in quality assurance, data, artificial intelligence, machine learning, web development, and UI/UX.";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: titleDefault,
      template: `%s | ${settings.fullName || "Moh Alwi Fuad"}`,
    },
    description,
    keywords: [
      "Moh Alwi Fuad",
      "Alwi Fuad",
      "Moh Alwi Fuad Portfolio",
      "Alwi Fuad Portfolio",
      "Quality Assurance",
      "Software Testing",
      "Data",
      "Artificial Intelligence",
      "Machine Learning",
      "Web Development",
      "UI UX",
    ],
    authors: [
      {
        name: settings.fullName || "Moh Alwi Fuad",
        url: siteUrl,
      },
    ],
    creator: settings.fullName || "Moh Alwi Fuad",
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      url: siteUrl,
      title: titleDefault,
      description,
      siteName: `${settings.fullName || "Moh Alwi Fuad"} Portfolio`,
      ...(settings.ogImageUrl
        ? {
            images: [
              {
                url: settings.ogImageUrl,
                width: 1200,
                height: 630,
                alt: titleDefault,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
      ...(settings.ogImageUrl ? { images: [settings.ogImageUrl] } : {}),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
