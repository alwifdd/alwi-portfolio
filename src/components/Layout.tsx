// src/components/Layout.tsx
import React, { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTopButton from "./ScrollToTopButton";
import DesktopHint from "./DesktopHint";
import type { SiteSettingsData } from "@/sanity/lib/types";
import { DEFAULT_SITE_SETTINGS } from "@/sanity/lib/portfolioData";

interface LayoutProps {
  children: ReactNode;
  settings?: SiteSettingsData;
  hasTestimonials?: boolean;
  hasArticles?: boolean;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  settings = DEFAULT_SITE_SETTINGS,
  hasTestimonials = false,
  hasArticles = true,
}) => {
  return (
    <div style={{ position: "relative", minHeight: "100svh" }}>
      <Header
        logoText={settings.logoText}
        cvUrl={settings.cvUrl}
        cvButtonLabel={settings.cvButtonLabel}
        hasTestimonials={hasTestimonials}
        hasArticles={hasArticles}
      />
      <main>{children}</main>
      <Footer settings={settings} />
      <ScrollToTopButton />
      <DesktopHint />
    </div>
  );
};

export default Layout;
