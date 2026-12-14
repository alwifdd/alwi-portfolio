"use client";

import React, { useEffect, useRef } from "react";
import styles from "../styles/Footer.module.css";

interface CloudSpritePair {
  sharp: HTMLCanvasElement;
  blurred: HTMLCanvasElement;
  w: number;
  h: number;
}

interface CloudEntity {
  id: number;
  spriteIdx: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSpeed: number;
  scale: number;
  opacity: number;
  bobPhase: number;
  bobAmp: number;
  squish: number;
  squishVel: number;
  blurMix: number; // 0 = crisp puffy cloud, 1 = soft blurred mist behind left text
}

interface CloudShapeSpec {
  w: number;
  h: number;
  baseRect: [number, number, number, number, number]; // [x, y, width, height, radius]
  domes: Array<[number, number, number]>; // [cx, cy, r]
}

/**
 * Draws clean, soft puffy cumulus silhouettes (like classic sky clouds with
 * sunlit white tops and gentle ice-blue inner shading at the flat base),
 * plus a pre-baked blurred twin for zero-cost automatic blurring behind left text.
 */
function createCloudSpritePairs(): CloudSpritePair[] {
  const specs: CloudShapeSpec[] = [
    // Classic 3-dome puffy cloud
    {
      w: 260,
      h: 150,
      baseRect: [42, 74, 176, 44, 22],
      domes: [
        [78, 80, 32],
        [124, 58, 42],
        [168, 72, 34],
        [192, 88, 22],
      ],
    },
    // Wide 4-dome cumulus
    {
      w: 310,
      h: 160,
      baseRect: [42, 80, 226, 46, 23],
      domes: [
        [78, 88, 30],
        [118, 66, 40],
        [168, 56, 45],
        [214, 76, 34],
        [242, 92, 22],
      ],
    },
    // Compact fluffy cloudlet
    {
      w: 210,
      h: 132,
      baseRect: [38, 66, 134, 38, 19],
      domes: [
        [72, 72, 27],
        [108, 54, 35],
        [144, 70, 26],
      ],
    },
  ];

  const drawCloudPath = (
    ctx: CanvasRenderingContext2D,
    spec: CloudShapeSpec,
  ) => {
    const [bx, by, bw, bh, br] = spec.baseRect;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, br);
    for (const [cx, cy, r] of spec.domes) {
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
  };

  const paintCrispCloud = (
    ctx: CanvasRenderingContext2D,
    spec: CloudShapeSpec,
  ) => {
    const [, by, , bh] = spec.baseRect;
    const topY = Math.min(...spec.domes.map(([, cy, r]) => cy - r));
    const bottomY = by + bh;

    ctx.save();
    // Gentle atmospheric outer softness so edges feel natural, never harsh clip-art
    ctx.shadowColor = "rgba(0, 52, 122, 0.16)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;

    const fillGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
    fillGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    fillGrad.addColorStop(0.62, "rgba(250, 253, 255, 0.96)");
    fillGrad.addColorStop(1, "rgba(214, 238, 255, 0.93)");

    drawCloudPath(ctx, spec);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    // Subtle sunlit top inner rim highlight
    ctx.save();
    drawCloudPath(ctx, spec);
    ctx.clip();
    const rimGrad = ctx.createLinearGradient(0, topY, 0, topY + 34);
    rimGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    rimGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, topY, spec.w, 40);
    ctx.restore();
  };

  return specs.map((spec) => {
    const sharp = document.createElement("canvas");
    sharp.width = spec.w;
    sharp.height = spec.h;
    const sCtx = sharp.getContext("2d");
    if (sCtx) {
      sCtx.filter = "blur(0.8px)";
      paintCrispCloud(sCtx, spec);
      sCtx.filter = "none";
    }

    const blurred = document.createElement("canvas");
    blurred.width = spec.w;
    blurred.height = spec.h;
    const bCtx = blurred.getContext("2d");
    if (bCtx) {
      bCtx.filter = "blur(15px)";
      bCtx.drawImage(sharp, 0, 0);
      bCtx.filter = "none";
    }

    return { sharp, blurred, w: spec.w, h: spec.h };
  });
}

export default function InteractiveFooterClouds() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const portal = canvas?.parentElement;
    if (!canvas || !portal) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprites = createCloudSpritePairs();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let width = 1;
    let height = 1;
    let dpr = 1;

    // Cached bounding box of the left text column (relative to .footerPortal)
    let textZone = { left: 40, top: 48, right: 520, bottom: 300 };

    const measureTextZone = () => {
      const portalRect = portal.getBoundingClientRect();
      const textEl = portal.querySelector<HTMLElement>("[data-cloud-text-zone]");
      if (!textEl) return;
      const r = textEl.getBoundingClientRect();
      textZone = {
        left: r.left - portalRect.left - 18,
        top: r.top - portalRect.top - 14,
        right: r.right - portalRect.left + 18,
        bottom: r.bottom - portalRect.top + 14,
      };
    };

    const clouds: CloudEntity[] = [
      // Positioned in open sky & behind the right Liquid Glass card by default
      {
        id: 0,
        spriteIdx: 1,
        x: 560,
        y: 66,
        vx: 0,
        vy: 0,
        baseSpeed: 0.2,
        scale: 0.86,
        opacity: 0.94,
        bobPhase: 0.3,
        bobAmp: 4,
        squish: 0,
        squishVel: 0,
        blurMix: 0,
      },
      {
        id: 1,
        spriteIdx: 0,
        x: 920,
        y: 96,
        vx: 0,
        vy: 0,
        baseSpeed: 0.15,
        scale: 0.92,
        opacity: 0.92,
        bobPhase: 2.1,
        bobAmp: 4.5,
        squish: 0,
        squishVel: 0,
        blurMix: 0,
      },
      {
        id: 2,
        spriteIdx: 2,
        x: 700,
        y: 285,
        vx: 0,
        vy: 0,
        baseSpeed: 0.24,
        scale: 0.84,
        opacity: 0.88,
        bobPhase: 3.7,
        bobAmp: 3.5,
        squish: 0,
        squishVel: 0,
        blurMix: 0,
      },
      {
        id: 3,
        spriteIdx: 2,
        x: 190,
        y: 54,
        vx: 0,
        vy: 0,
        baseSpeed: 0.17,
        scale: 0.78,
        opacity: 0.86,
        bobPhase: 5.1,
        bobAmp: 3.5,
        squish: 0,
        squishVel: 0,
        blurMix: 0,
      },
    ];

    let initializedPositions = false;

    const resize = () => {
      const rect = portal.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      measureTextZone();

      if (!initializedPositions && width > 40) {
        initializedPositions = true;
        clouds[0].x = width * 0.5;
        clouds[0].y = 64;
        clouds[1].x = width * 0.84;
        clouds[1].y = 108;
        clouds[2].x = width * 0.64;
        clouds[2].y = Math.max(190, height - 76);
        clouds[3].x = width * 0.2;
        clouds[3].y = 48;
      }
    };

    resize();

    // Compute 0..1 overlap of a cloud with the left text zone so it blurs smoothly behind text!
    const computeTextOverlap = (c: CloudEntity): number => {
      const sp = sprites[c.spriteIdx];
      const halfW = sp.w * c.scale * 0.36;
      const halfH = sp.h * c.scale * 0.32;

      const cLeft = c.x - halfW;
      const cRight = c.x + halfW;
      const cTop = c.y - halfH;
      const cBottom = c.y + halfH;

      const overlapX = Math.max(
        0,
        Math.min(cRight, textZone.right) - Math.max(cLeft, textZone.left),
      );
      const overlapY = Math.max(
        0,
        Math.min(cBottom, textZone.bottom) - Math.max(cTop, textZone.top),
      );

      if (overlapX <= 0 || overlapY <= 0) return 0;

      const cloudArea = Math.max(1, halfW * 2 * (halfH * 2));
      const ratio = (overlapX * overlapY) / cloudArea;
      // Ramp up quickly as soon as ~25% of the cloud enters behind the text
      return Math.min(1, ratio * 2.6);
    };

    let draggedCloud: CloudEntity | null = null;
    let dragPointerId = -1;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let lastDragX = 0;
    let lastDragY = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      active: false,
    };

    const hitTestCloud = (px: number, py: number): CloudEntity | null => {
      for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i];
        const sp = sprites[c.spriteIdx];
        const rx = sp.w * c.scale * 0.38;
        const ry = sp.h * c.scale * 0.34;
        const dx = (px - c.x) / Math.max(rx, 1);
        const dy = (py - c.y) / Math.max(ry, 1);
        if (dx * dx + dy * dy <= 1) {
          return c;
        }
      }
      return null;
    };

    const isInteractiveChild = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest("a, button, input, textarea, [data-no-cloud-drag]"),
      );
    };

    const toLocalCoords = (clientX: number, clientY: number) => {
      const rect = portal.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (isInteractiveChild(e.target)) return;

      const { x, y } = toLocalCoords(e.clientX, e.clientY);
      const hit = hitTestCloud(x, y);
      if (!hit) return;

      draggedCloud = hit;
      dragPointerId = e.pointerId;
      dragOffsetX = hit.x - x;
      dragOffsetY = hit.y - y;
      lastDragX = x;
      lastDragY = y;
      hit.vx = 0;
      hit.vy = 0;
      hit.squishVel = -0.055;

      portal.style.cursor = "grabbing";
      portal.style.userSelect = "none";
      try {
        portal.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = toLocalCoords(e.clientX, e.clientY);
      pointer.prevX = pointer.active ? pointer.x : x;
      pointer.prevY = pointer.active ? pointer.y : y;
      pointer.x = x;
      pointer.y = y;
      pointer.active =
        x >= -40 && x <= width + 40 && y >= -40 && y <= height + 40;

      if (draggedCloud && e.pointerId === dragPointerId) {
        const nextX = x + dragOffsetX;
        const nextY = y + dragOffsetY;
        draggedCloud.vx = (x - lastDragX) * 0.65;
        draggedCloud.vy = (y - lastDragY) * 0.65;
        draggedCloud.x = nextX;
        draggedCloud.y = nextY;
        lastDragX = x;
        lastDragY = y;
        return;
      }

      if (e.pointerType === "mouse") {
        if (isInteractiveChild(e.target)) {
          portal.style.cursor = "";
        } else {
          const hovered = hitTestCloud(x, y);
          portal.style.cursor = hovered ? "grab" : "";
        }
      }
    };

    const finishDrag = (e: PointerEvent) => {
      if (!draggedCloud || e.pointerId !== dragPointerId) return;
      draggedCloud.vx = Math.max(-9, Math.min(9, draggedCloud.vx));
      draggedCloud.vy = Math.max(-7, Math.min(7, draggedCloud.vy));
      draggedCloud.squishVel = 0.045;
      draggedCloud = null;
      dragPointerId = -1;
      portal.style.cursor = "";
      portal.style.userSelect = "";
      try {
        if (portal.hasPointerCapture(e.pointerId)) {
          portal.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      if (!draggedCloud) {
        portal.style.cursor = "";
      }
    };

    let rafId = 0;
    let isInViewport = false;
    let isTabVisible = !document.hidden;
    const startTime = performance.now();

    const draw = (now: number) => {
      const t = (now - startTime) * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const pointerVx = pointer.active ? pointer.x - pointer.prevX : 0;
      const pointerVy = pointer.active ? pointer.y - pointer.prevY : 0;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;

      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        const sp = sprites[c.spriteIdx];
        const halfW = (sp.w * c.scale) / 2;

        if (!prefersReducedMotion.matches) {
          if (draggedCloud !== c) {
            if (pointer.active && !draggedCloud) {
              const dx = c.x - pointer.x;
              const dy = c.y - pointer.y;
              const dist = Math.hypot(dx, dy);
              const radius = sp.w * c.scale * 0.42;
              if (dist < radius && dist > 0.01) {
                const influence = (1 - dist / radius) * 0.13;
                c.vx +=
                  (dx / dist) * influence * 0.52 + pointerVx * influence * 0.16;
                c.vy +=
                  (dy / dist) * influence * 0.42 + pointerVy * influence * 0.16;
              }
            }

            c.x += c.baseSpeed + c.vx;
            c.y += c.vy;

            c.vx *= 0.945;
            c.vy *= 0.945;

            const minY = 28;
            const maxY = Math.max(minY + 20, height - 28);
            if (c.y < minY) {
              c.y = minY;
              c.vy = Math.abs(c.vy) * 0.45;
            } else if (c.y > maxY) {
              c.y = maxY;
              c.vy = -Math.abs(c.vy) * 0.45;
            }

            if (c.x - halfW > width + 36) {
              c.x = -halfW - 24;
            } else if (c.x + halfW < -36) {
              c.x = width + halfW + 24;
            }
          }

          c.squishVel += -c.squish * 0.18;
          c.squishVel *= 0.78;
          c.squish += c.squishVel;
        }

        // Smoothly auto-blur & soften opacity whenever the cloud is behind the left text zone!
        const targetBlur = computeTextOverlap(c);
        c.blurMix += (targetBlur - c.blurMix) * 0.14;

        const bobOffset = prefersReducedMotion.matches
          ? 0
          : Math.sin(t * 0.85 + c.bobPhase) * c.bobAmp;

        const sx = c.scale * (1 - c.squish);
        const sy = c.scale * (1 + c.squish * 0.85);
        const drawW = sp.w * sx;
        const drawH = sp.h * sy;
        const dx = c.x - drawW / 2;
        const dy = c.y + bobOffset - drawH / 2;

        // Crisp puffy cloud when in open sky / behind Liquid Glass card
        const sharpAlpha = c.opacity * (1 - c.blurMix);
        if (sharpAlpha > 0.01) {
          ctx.globalAlpha = sharpAlpha;
          ctx.drawImage(sp.sharp, dx, dy, drawW, drawH);
        }

        // Soft, subtle blurred mist when behind left white text so text stays 100% legible!
        const blurAlpha = c.opacity * 0.32 * c.blurMix;
        if (blurAlpha > 0.01) {
          ctx.globalAlpha = blurAlpha;
          ctx.drawImage(sp.blurred, dx, dy, drawW, drawH);
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      draw(now);
      if (isInViewport && isTabVisible && !prefersReducedMotion.matches) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (prefersReducedMotion.matches) {
        draw(performance.now());
        return;
      }
      if (!rafId && isInViewport && isTabVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isInViewport = Boolean(entry?.isIntersecting);
        if (isInViewport) {
          measureTextZone();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 },
    );
    io.observe(portal);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            draw(performance.now());
          })
        : null;
    ro?.observe(portal);

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };

    portal.addEventListener("pointerdown", onPointerDown);
    portal.addEventListener("pointermove", onPointerMove, { passive: true });
    portal.addEventListener("pointerup", finishDrag);
    portal.addEventListener("pointercancel", finishDrag);
    portal.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    // Measure once fonts/layout settle
    measureTextZone();
    for (const c of clouds) {
      c.blurMix = computeTextOverlap(c);
    }
    draw(performance.now());

    return () => {
      stopLoop();
      io.disconnect();
      ro?.disconnect();
      portal.style.cursor = "";
      portal.style.userSelect = "";
      portal.removeEventListener("pointerdown", onPointerDown);
      portal.removeEventListener("pointermove", onPointerMove);
      portal.removeEventListener("pointerup", finishDrag);
      portal.removeEventListener("pointercancel", finishDrag);
      portal.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={styles.cloudsCanvas}
      aria-hidden="true"
    />
  );
}
