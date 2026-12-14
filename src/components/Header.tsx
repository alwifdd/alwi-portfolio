"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiDownload, FiMenu, FiX } from "react-icons/fi";
import styles from "../styles/Header.module.css";

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
}

interface HeaderProps {
  logoText?: string;
  cvUrl?: string;
  cvButtonLabel?: string;
  hasTestimonials?: boolean;
  hasArticles?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  logoText = "A",
  cvUrl = "/CV_MOH ALWI FUAD.pdf",
  cvButtonLabel = "Download CV",
  hasTestimonials = false,
  hasArticles = true,
}) => {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dotAnimationKey, setDotAnimationKey] = useState(0);
  const hasScrolledAway = useRef(false);

  const navItems: NavItemConfig[] = useMemo(() => {
    const items: NavItemConfig[] = [
      { id: "selected-work", label: "Work", href: "/#selected-work" },
      { id: "skills", label: "Toolkit", href: "/#skills" },
      { id: "experience", label: "Journey", href: "/#experience" },
      { id: "certificates", label: "Certificates", href: "/#certificates" },
    ];

    if (hasTestimonials) {
      items.push({
        id: "testimonials",
        label: "Testimonials",
        href: "/#testimonials",
      });
    }

    if (hasArticles) {
      items.push({ id: "writing", label: "Writing", href: "/#writing" });
    }

    items.push({ id: "contact", label: "Contact", href: "/#contact" });
    return items;
  }, [hasTestimonials, hasArticles]);

  // Scroll compression & playful A. dot bounce when returning to top
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);

      if (y > 140) {
        hasScrolledAway.current = true;
      }

      if (y <= 20 && hasScrolledAway.current) {
        setDotAnimationKey((prev) => prev + 1);
        hasScrolledAway.current = false;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Section scroll-spy on homepage
  useEffect(() => {
    if (!isHomePage) {
      if (pathname.startsWith("/projects")) {
        setActiveSection("selected-work");
      } else if (pathname.startsWith("/certificates")) {
        setActiveSection("certificates");
      } else {
        setActiveSection("");
      }
      return;
    }

    const trackedIds = [
      "hero",
      ...navItems.map((item) => item.id),
    ];

    const handleSpy = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.34;

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 60
      ) {
        setActiveSection("contact");
        return;
      }

      let current = "hero";
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          if (scrollPos >= top) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    handleSpy();
    window.addEventListener("scroll", handleSpy, { passive: true });
    window.addEventListener("resize", handleSpy, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleSpy);
      window.removeEventListener("resize", handleSpy);
    };
  }, [isHomePage, pathname, navItems]);

  // Close mobile menu on route change or Escape key
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const isLocalPdf = cvUrl.startsWith("/");

  return (
    <header
      className={`${styles.navbarOuter} ${isScrolled ? styles.scrolled : ""}`}
    >
      <div className={styles.navPill}>
        {/* LEFT: Signature A. Monogram */}
        <Link
          href="/"
          className={styles.logo}
          aria-label="Back to homepage"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className={styles.logoLetter}>{logoText}</span>
          <span key={dotAnimationKey} className={styles.logoDot}>
            .
          </span>
        </Link>

        {/* CENTER: Floating Section Links */}
        <nav className={styles.desktopNav} aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`${styles.navLink} ${
                  isActive ? styles.navLinkActive : ""
                }`}
                aria-current={isActive ? "location" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* RIGHT: CV Pill + Mobile Menu Button */}
        <div className={styles.navActions}>
          <a
            href={cvUrl}
            {...(isLocalPdf
              ? { download: true }
              : { target: "_blank", rel: "noopener noreferrer" })}
            className={styles.cvButton}
          >
            <span>{cvButtonLabel}</span>
            <FiDownload className={styles.cvIcon} aria-hidden="true" />
          </a>

          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-glass-menu"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* MOBILE FLOATING GLASS DRAWER */}
      <div
        id="mobile-glass-menu"
        className={`${styles.mobileDropdown} ${
          mobileMenuOpen ? styles.mobileDropdownOpen : ""
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <nav className={styles.mobileNavList} aria-label="Mobile navigation">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`${styles.mobileNavLink} ${
                  isActive ? styles.mobileNavLinkActive : ""
                }`}
                onClick={() => setMobileMenuOpen(false)}
                tabIndex={mobileMenuOpen ? 0 : -1}
              >
                <span>{item.label}</span>
                {isActive && <span className={styles.activeDot} />}
              </Link>
            );
          })}

          <a
            href={cvUrl}
            {...(isLocalPdf
              ? { download: true }
              : { target: "_blank", rel: "noopener noreferrer" })}
            className={styles.mobileCvLink}
            onClick={() => setMobileMenuOpen(false)}
            tabIndex={mobileMenuOpen ? 0 : -1}
          >
            <span>{cvButtonLabel}</span>
            <FiDownload aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
