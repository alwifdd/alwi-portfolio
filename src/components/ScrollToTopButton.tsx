"use client";

import React, { useEffect, useState } from "react";
import { FiArrowUp } from "react-icons/fi";
import styles from "../styles/ScrollToTopButton.module.css";

const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsVisible(scrollTop > 380);

      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(Math.min(100, Math.max(0, progress)));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button
      type="button"
      className={`${styles.scrollToTopBtn} ${isVisible ? styles.visible : ""}`}
      onClick={scrollToTop}
      style={{
        background: `conic-gradient(var(--electric-blue) ${scrollProgress}%, rgba(14, 165, 233, 0.14) ${scrollProgress}%)`,
      }}
      aria-label="Scroll back to top"
    >
      <span className={styles.innerCircle}>
        <FiArrowUp className={styles.arrowIcon} aria-hidden="true" />
      </span>
    </button>
  );
};

export default ScrollToTopButton;
