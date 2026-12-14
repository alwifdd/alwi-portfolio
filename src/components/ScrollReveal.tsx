"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
  as?: "div" | "section" | "article";
}

type RevealCallback = () => void;

let sharedObserver: IntersectionObserver | null = null;
const observedCallbacks = new WeakMap<Element, RevealCallback>();

function getSharedObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observedCallbacks.get(entry.target);
            if (cb) {
              cb();
              observedCallbacks.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px 48px 0px",
      },
    );
  }
  return sharedObserver;
}

export default function ScrollReveal({
  children,
  delayMs = 0,
  className = "",
  as = "div",
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = getSharedObserver();
    observedCallbacks.set(node, () => setVisible(true));
    observer.observe(node);

    return () => {
      observedCallbacks.delete(node);
      observer.unobserve(node);
    };
  }, []);

  const Tag = as;
  const subtleDelay = Math.min(delayMs, 50);

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      className={`sr-item ${visible ? "sr-visible" : ""} ${className}`.trim()}
      style={
        subtleDelay > 0
          ? ({ "--sr-delay": `${subtleDelay}ms` } as React.CSSProperties)
          : undefined
      }
    >
      {children}
    </Tag>
  );
}
