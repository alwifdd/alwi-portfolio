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
  const isScrolledRef = useRef(false);
  const activeSectionRef = useRef("hero");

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

  // Unified, rAF-throttled, zero-layout-thrash scroll handler
  useEffect(() => {
    if (!isHomePage) {
      const subSection = pathname.startsWith("/projects")
        ? "selected-work"
        : pathname.startsWith("/certificates")
          ? "certificates"
          : "";
      activeSectionRef.current = subSection;
      setActiveSection(subSection);
    }

    const trackedIds = ["hero", ...navItems.map((item) => item.id)];
    let sectionOffsets: Array<{ id: string; top: number }> = [];
    let maxScroll = 1;
    let viewHeight = window.innerHeight;
    let rafId = 0;

    const measureOffsets = () => {
      viewHeight = window.innerHeight;
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - viewHeight,
      );

      if (!isHomePage) return;

      const scrollY = window.scrollY;
      const measured: Array<{ id: string; top: number }> = [];
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (el) {
          measured.push({
            id,
            top: el.getBoundingClientRect().top + scrollY,
          });
        }
      }
      sectionOffsets = measured;
    };

    const syncOnScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const nextScrolled = y > 24;

      if (nextScrolled !== isScrolledRef.current) {
        isScrolledRef.current = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      if (y > 140) {
        hasScrolledAway.current = true;
      } else if (y <= 20 && hasScrolledAway.current) {
        hasScrolledAway.current = false;
        setDotAnimationKey((prev) => prev + 1);
      }

      if (!isHomePage || sectionOffsets.length === 0) return;

      let nextActive = "hero";
      if (y >= maxScroll - 60) {
        nextActive = "contact";
      } else {
        const probeY = y + viewHeight * 0.34;
        for (let i = 0; i < sectionOffsets.length; i++) {
          if (probeY >= sectionOffsets[i].top) {
            nextActive = sectionOffsets[i].id;
          }
        }
      }

      if (nextActive !== activeSectionRef.current) {
        activeSectionRef.current = nextActive;
        setActiveSection(nextActive);
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncOnScroll);
      }
    };

    measureOffsets();
    syncOnScroll();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measureOffsets();
            handleScroll();
          })
        : null;
    ro?.observe(document.documentElement);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", measureOffsets, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", measureOffsets);
    };
  }, [isHomePage, pathname, navItems]);

  // Delegated smooth in-page anchor scrolling (keeps route transitions instant!)
  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;

      const isHashOnly = rawHref.startsWith("#") && rawHref.length > 1;
      const isRootHash =
        window.location.pathname === "/" && rawHref.startsWith("/#");

      if (!isHashOnly && !isRootHash) return;

      const targetId = isHashOnly ? rawHref.slice(1) : rawHref.slice(2);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      event.preventDefault();
      setMobileMenuOpen(false);

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      targetEl.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });

      window.history.pushState(null, "", `#${targetId}`);
    };

    document.addEventListener("click", onDocumentClick);
    return () => document.removeEventListener("click", onDocumentClick);
  }, []);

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
  const isSanityDirectDownload = cvUrl.includes("cdn.sanity.io/files/");
  const resolvedCvHref = isSanityDirectDownload ? "/cv" : cvUrl;

  const cvLinkProps = isLocalPdf
    ? { download: true }
    : isSanityDirectDownload
      ? {}
      : { target: "_blank", rel: "noopener noreferrer" };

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
          <a href={resolvedCvHref} {...cvLinkProps} className={styles.cvButton}>
            <span>{cvButtonLabel}</span>
            <FiDownload className={styles.cvIcon} aria-hidden="true" />
          </a>

          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-glass-menu"
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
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
            href={resolvedCvHref}
            {...cvLinkProps}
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
