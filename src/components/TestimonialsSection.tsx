"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import {
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
} from "react-icons/fi";
import ScrollReveal from "./ScrollReveal";
import type { TestimonialViewItem } from "@/sanity/lib/types";
import styles from "../styles/TestimonialsSection.module.css";

interface TestimonialsSectionProps {
  heading?: string;
  subtitle?: string;
  testimonials: TestimonialViewItem[];
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  heading = "Kind Words & Collaborations",
  subtitle = "Reflections from mentors, teammates, and collaborators I have worked with.",
  testimonials,
}) => {
  const baseCount = testimonials.length;
  const isCarousel = baseCount >= 2;

  // Repeat items into multiple sets so left & right neighbors always exist for seamless infinite loop
  const repeatSets = baseCount === 2 ? 5 : baseCount >= 3 ? 3 : 1;
  const middleSet = Math.floor(repeatSets / 2);

  const virtualItems = useMemo(() => {
    if (!isCarousel) {
      return testimonials.map((item, idx) => ({
        virtualKey: `${item.id}-0`,
        virtualIndex: idx,
        realIndex: idx,
        item,
      }));
    }

    const list: Array<{
      virtualKey: string;
      virtualIndex: number;
      realIndex: number;
      item: TestimonialViewItem;
    }> = [];

    for (let s = 0; s < repeatSets; s++) {
      testimonials.forEach((item, rIdx) => {
        const vIdx = s * baseCount + rIdx;
        list.push({
          virtualKey: `${item.id}-${s}-${rIdx}`,
          virtualIndex: vIdx,
          realIndex: rIdx,
          item,
        });
      });
    }
    return list;
  }, [testimonials, isCarousel, repeatSets, baseCount]);

  const initialVirtualIndex = isCarousel ? middleSet * baseCount : 0;

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeVirtualIndex, setActiveVirtualIndex] =
    useState<number>(initialVirtualIndex);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const dragState = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    lastX: 0,
    velocity: 0,
    movedDistance: 0,
  });

  const scrollRaf = useRef<number>(0);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Compute exact scrollLeft that centers a given virtual card in the viewport
  const getTargetScrollLeft = useCallback((vIdx: number) => {
    const track = trackRef.current;
    const card = cardRefs.current[vIdx];
    if (!track || !card) return null;
    return card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
  }, []);

  const scrollToVirtualIndex = useCallback(
    (vIdx: number, behavior: ScrollBehavior = "smooth") => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(virtualItems.length - 1, vIdx));
      const targetLeft = getTargetScrollLeft(clamped);
      if (targetLeft === null) return;

      if (behavior === "auto") {
        track.style.scrollBehavior = "auto";
        track.scrollLeft = targetLeft;
        track.style.scrollBehavior = "";
      } else {
        track.scrollTo({ left: targetLeft, behavior: "smooth" });
      }
      setActiveVirtualIndex(clamped);
    },
    [getTargetScrollLeft, virtualItems.length],
  );

  // Center initial middle-set card on mount & window resize
  useEffect(() => {
    if (!isCarousel) return;
    const centerInitial = () => {
      scrollToVirtualIndex(middleSet * baseCount, "auto");
    };
    const id = requestAnimationFrame(centerInitial);
    window.addEventListener("resize", centerInitial, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", centerInitial);
    };
  }, [isCarousel, middleSet, baseCount, scrollToVirtualIndex]);

  // Track which card is closest to viewport center + silently recenter into middle set when settled
  const detectClosestCard = useCallback(() => {
    const track = trackRef.current;
    if (!track || virtualItems.length === 0) return;

    const viewportCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    for (let i = 0; i < cardRefs.current.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const cardCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(cardCenter - viewportCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = i;
      }
    }

    setActiveVirtualIndex(closestIdx);
    return closestIdx;
  }, [virtualItems.length]);

  const recenterIfNeeded = useCallback(
    (currentIdx: number) => {
      if (!isCarousel || dragState.current.active) return;
      const realIdx = ((currentIdx % baseCount) + baseCount) % baseCount;
      const middleEquivalent = middleSet * baseCount + realIdx;

      if (
        currentIdx < baseCount ||
        currentIdx >= (repeatSets - 1) * baseCount
      ) {
        scrollToVirtualIndex(middleEquivalent, "auto");
      }
    },
    [isCarousel, baseCount, middleSet, repeatSets, scrollToVirtualIndex],
  );

  const handleTrackScroll = useCallback(() => {
    if (scrollRaf.current) {
      cancelAnimationFrame(scrollRaf.current);
    }

    scrollRaf.current = requestAnimationFrame(() => {
      const idx = detectClosestCard();
      scrollRaf.current = 0;

      if (settleTimer.current) {
        clearTimeout(settleTimer.current);
      }

      settleTimer.current = setTimeout(() => {
        if (typeof idx === "number") {
          recenterIfNeeded(idx);
        }
      }, 220);
    });
  }, [detectClosestCard, recenterIfNeeded]);

  useEffect(() => {
    return () => {
      if (scrollRaf.current) cancelAnimationFrame(scrollRaf.current);
      if (settleTimer.current) clearTimeout(settleTimer.current);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle auto-advance (like siporto.com), paused when offscreen/hover/drag/focus & disabled for reduced-motion
  useEffect(() => {
    if (!isCarousel || !isInView || isPaused || isDragging) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      scrollToVirtualIndex(activeVirtualIndex + 1, "smooth");
    }, 4200);

    return () => window.clearInterval(timer);
  }, [
    isCarousel,
    isInView,
    isPaused,
    isDragging,
    activeVirtualIndex,
    scrollToVirtualIndex,
  ]);

  // Pointer drag-to-slide handlers (mouse grab & drag)
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isCarousel || event.pointerType === "touch" || event.button !== 0) {
      return;
    }
    const track = trackRef.current;
    if (!track) return;

    dragState.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      lastX: event.clientX,
      velocity: 0,
      movedDistance: 0,
    };

    setIsDragging(true);
    track.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const track = trackRef.current;
    if (!track) return;

    const deltaX = event.clientX - dragState.current.startX;
    dragState.current.velocity = event.clientX - dragState.current.lastX;
    dragState.current.lastX = event.clientX;
    dragState.current.movedDistance = Math.max(
      dragState.current.movedDistance,
      Math.abs(deltaX),
    );

    track.scrollLeft = dragState.current.startScrollLeft - deltaX;
  };

  const finishPointerDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const track = trackRef.current;
    const { pointerId, velocity, movedDistance } = dragState.current;

    dragState.current.active = false;
    setIsDragging(false);

    if (track && track.hasPointerCapture(pointerId)) {
      track.releasePointerCapture(pointerId);
    }

    if (movedDistance > 6) {
      const closest = detectClosestCard() ?? activeVirtualIndex;
      const flickOffset = velocity < -10 ? 1 : velocity > 10 ? -1 : 0;
      scrollToVirtualIndex(closest + flickOffset, "smooth");
    } else {
      // Treat as click: if user clicked a neighboring side card, glide it into center
      const targetEl = (event.target as HTMLElement | null)?.closest(
        "[data-virtual-idx]",
      ) as HTMLElement | null;
      if (targetEl) {
        const clickedIdx = Number(targetEl.dataset.virtualIdx);
        if (!Number.isNaN(clickedIdx) && clickedIdx !== activeVirtualIndex) {
          scrollToVirtualIndex(clickedIdx, "smooth");
        }
      }
    }
  };

  if (!testimonials || baseCount === 0) {
    return null;
  }

  const activeRealIndex =
    ((activeVirtualIndex % baseCount) + baseCount) % baseCount;

  const handlePrev = () => {
    scrollToVirtualIndex(activeVirtualIndex - 1, "smooth");
  };

  const handleNext = () => {
    scrollToVirtualIndex(activeVirtualIndex + 1, "smooth");
  };

  const handleDotClick = (targetRealIdx: number) => {
    const currentSetStart =
      Math.floor(activeVirtualIndex / baseCount) * baseCount;
    scrollToVirtualIndex(currentSetStart + targetRealIdx, "smooth");
  };

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className={styles.section}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="container">
        <ScrollReveal className={styles.sectionHeader}>
          <span className="section-eyebrow">What People Say</span>
          <h2 className={styles.title}>{heading}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </ScrollReveal>
      </div>

      {/* DRAGGABLE & SWIPEABLE CENTER-SPOTLIGHT SLIDER */}
      <div
        className={`${styles.sliderViewportWrap} ${
          !isCarousel ? styles.singleWrap : ""
        }`}
      >
        <div
          ref={trackRef}
          className={`${styles.sliderTrack} ${
            isDragging ? styles.isDragging : ""
          } ${!isCarousel ? styles.singleTrack : ""}`}
          onScroll={isCarousel ? handleTrackScroll : undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={finishPointerDrag}
          onKeyDown={(e) => {
            if (!isCarousel) return;
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              handlePrev();
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              handleNext();
            }
          }}
          tabIndex={isCarousel ? 0 : -1}
          role="region"
          aria-roledescription={isCarousel ? "carousel" : undefined}
          aria-label="Testimonials"
        >
          {virtualItems.map(({ virtualKey, virtualIndex, item }) => {
            const isActive = !isCarousel || virtualIndex === activeVirtualIndex;

            return (
              <article
                key={virtualKey}
                ref={(el) => {
                  cardRefs.current[virtualIndex] = el;
                }}
                data-virtual-idx={virtualIndex}
                className={`${styles.card} ${
                  isActive ? styles.cardActive : styles.cardSide
                }`}
              >
                <div className={styles.cardTop}>
                  <div className={styles.headingGroup}>
                    {item.headline ? (
                      <h3 className={styles.cardHeadline}>{item.headline}</h3>
                    ) : item.relationship ? (
                      <span className={styles.contextPill}>
                        {item.relationship}
                      </span>
                    ) : (
                      <span />
                    )}
                  </div>

                  <span className={styles.quoteGlyph} aria-hidden="true">
                    &ldquo;
                  </span>
                </div>

                {item.headline && item.relationship && (
                  <span className={styles.contextPillSub}>
                    {item.relationship}
                  </span>
                )}

                <blockquote className={styles.quoteText}>
                  {item.content}
                </blockquote>

                <div className={styles.personFooter}>
                  <div className={styles.personIdentity}>
                    {item.avatarUrl ? (
                      <div className={styles.avatarBox}>
                        <Image
                          src={item.avatarUrl}
                          alt={item.name}
                          width={46}
                          height={46}
                          draggable={false}
                          className={styles.avatarImg}
                        />
                      </div>
                    ) : (
                      <div className={styles.avatarFallback} aria-hidden="true">
                        {getInitials(item.name)}
                      </div>
                    )}

                    <div className={styles.personMeta}>
                      <strong className={styles.personName}>{item.name}</strong>
                      <span className={styles.personRole}>
                        {item.role}
                        {item.company ? ` · ${item.company}` : ""}
                      </span>
                    </div>
                  </div>

                  {item.profileUrl && (
                    <a
                      href={item.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.profileLink}
                      aria-label={`View ${item.name}'s profile`}
                      onClick={(e) => {
                        if (dragState.current.movedDistance > 6) {
                          e.preventDefault();
                        }
                      }}
                    >
                      <FiExternalLink />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* CONTROLS & DOTS */}
      {isCarousel && (
        <div className="container">
          <div className={styles.paginationBar}>
            <button
              type="button"
              onClick={handlePrev}
              className={styles.pageBtn}
              aria-label="Previous testimonial"
            >
              <FiChevronLeft />
            </button>

            <div className={styles.dots} role="tablist" aria-label="Choose testimonial">
              {testimonials.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeRealIndex}
                  onClick={() => handleDotClick(idx)}
                  className={`${styles.dot} ${
                    idx === activeRealIndex ? styles.dotActive : ""
                  }`}
                  aria-label={`Show testimonial from ${t.name}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className={styles.pageBtn}
              aria-label="Next testimonial"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default TestimonialsSection;
