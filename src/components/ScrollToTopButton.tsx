"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiArrowUp } from "react-icons/fi";
import styles from "../styles/ScrollToTopButton.module.css";

const ScrollToTopButton = () => {
  const btnRef = useRef<HTMLButtonElement>(null);
  const visibleRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;
    let maxScroll = 1;

    const updateMaxScroll = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const syncProgress = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const nextVisible = scrollTop > 380;

      if (nextVisible !== visibleRef.current) {
        visibleRef.current = nextVisible;
        setIsVisible(nextVisible);
      }

      if (btnRef.current && nextVisible) {
        const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
        btnRef.current.style.setProperty(
          "--scroll-progress",
          `${pct.toFixed(1)}%`,
        );
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncProgress);
      }
    };

    updateMaxScroll();
    syncProgress();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateMaxScroll)
        : null;
    ro?.observe(document.documentElement);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateMaxScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateMaxScroll);
    };
  }, []);

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={`${styles.scrollToTopBtn} ${isVisible ? styles.visible : ""}`}
      onClick={scrollToTop}
      aria-label="Scroll back to top"
    >
      <span className={styles.innerCircle}>
        <FiArrowUp className={styles.arrowIcon} aria-hidden="true" />
      </span>
    </button>
  );
};

export default ScrollToTopButton;
