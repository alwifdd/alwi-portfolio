"use client";

import React, { useEffect, useState } from "react";
import { FiMonitor, FiX } from "react-icons/fi";
import styles from "../styles/DesktopHint.module.css";

const STORAGE_KEY = "alwi-desktop-hint-dismissed";
const AUTO_HIDE_MS = 9000;

/**
 * Small, dismissible notice shown once to phone visitors:
 * the site is fully responsive, but the interactions shine on desktop.
 */
const DesktopHint: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isPhone = window.matchMedia("(max-width: 768px)").matches;
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      /* storage unavailable — just show it */
    }
    if (!isPhone || dismissed) return;

    const showTimer = window.setTimeout(() => setVisible(true), 1200);
    return () => window.clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const hideTimer = window.setTimeout(() => dismiss(), AUTO_HIDE_MS);
    return () => window.clearTimeout(hideTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const dismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 320);
  };

  if (!visible) return null;

  return (
    <div
      className={`${styles.hint} ${leaving ? styles.leaving : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.icon} aria-hidden="true">
        <FiMonitor />
      </span>
      <p className={styles.text}>
        <strong>Best experienced on desktop.</strong>
        <span> Mobile works great too — enjoy exploring!</span>
      </p>
      <button
        type="button"
        className={styles.close}
        onClick={dismiss}
        aria-label="Dismiss notice"
      >
        <FiX aria-hidden="true" />
      </button>
    </div>
  );
};

export default DesktopHint;
