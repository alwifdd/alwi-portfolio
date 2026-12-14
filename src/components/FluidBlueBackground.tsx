"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "../styles/FluidBlueBackground.module.css";

interface FluidBlueBackgroundProps {
  variant?: "hero" | "footer";
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Natural atmospheric sky with soft multi-layered clouds & interactive trailing wind-wake physics
const FRAGMENT_SHADER = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif

  varying vec2 v_uv;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec2 u_mouseVel;
  uniform float u_mouseActive;
  uniform float u_variant; // 0.0 = daytime clear sky hero, 1.0 = interactive cumulus sky footer
  uniform vec4 u_wakes[6]; // (x, y, strength, radius) trailing interactive cloud wakes

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // 3-octave soft cloud FBM (fast GPU throughput during 120Hz scroll)
  float cloudFbm(vec2 p) {
    float sum = 0.0;
    float amp = 0.56;
    mat2 rot = mat2(0.84, 0.54, -0.54, 0.84);
    for (int i = 0; i < 3; i++) {
      sum += amp * vnoise(p);
      p = rot * p * 2.06 + vec2(3.7, 1.9);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
    vec2 m = vec2((u_mouse.x - 0.5) * aspect, u_mouse.y - 0.5);

    float isFooter = step(0.5, u_variant);

    // Live cursor breeze + 6-point trailing wake so clouds visibly part, swirl & drift back
    vec2 diff = p - m;
    float dist = length(diff);
    float liveRadius = mix(0.44, 0.52, isFooter);
    float breezeZone = smoothstep(liveRadius, 0.0, dist) * u_mouseActive;

    vec2 airPush =
      normalize(diff + vec2(0.0001)) * breezeZone * mix(0.045, 0.115, isFooter) +
      u_mouseVel * breezeZone * mix(0.14, 0.32, isFooter);

    float wakeField = breezeZone * 0.75;
    float silverRim = 0.0;

    for (int i = 0; i < 6; i++) {
      vec4 w = u_wakes[i];
      if (w.z > 0.005) {
        vec2 wp = vec2((w.x - 0.5) * aspect, w.y - 0.5);
        vec2 wd = p - wp;
        float wDist = length(wd);
        float falloff = smoothstep(w.w, 0.0, wDist) * w.z;
        // Gentle vortex swirl + outward cloud displacement
        vec2 swirlDir = vec2(-wd.y, wd.x);
        airPush += normalize(wd + vec2(0.0001)) * falloff * mix(0.025, 0.095, isFooter);
        airPush += swirlDir * falloff * mix(0.02, 0.11, isFooter);
        wakeField = max(wakeField, falloff);
        // Sunlit silver-lining rim along the parted cloud edge
        float ring = smoothstep(w.w * 0.95, w.w * 0.42, wDist) *
                     smoothstep(0.04, w.w * 0.46, wDist) * w.z;
        silverRim = max(silverRim, ring);
      }
    }

    vec2 skyPos = p - airPush;
    float t = u_time;

    // Two natural wind layers at different altitudes
    vec2 lowWind = vec2(t * mix(0.022, 0.034, isFooter), t * 0.005);
    vec2 highWind = vec2(t * mix(0.036, 0.052, isFooter), -t * 0.007);

    float warp = cloudFbm(skyPos * 1.45 + lowWind * 0.65);
    float broadLayer = cloudFbm(skyPos * mix(1.85, 2.15, isFooter) + lowWind + warp * 0.38);
    float wispLayer  = cloudFbm(skyPos * mix(3.3, 3.7, isFooter) + highWind - warp * 0.28);

    float rawDensity = broadLayer * 0.70 + wispLayer * 0.30;

    vec3 color;

    if (isFooter < 0.5) {
      // HERO: Calm daytime sky fading seamlessly into page canvas (#F4F9FF)
      rawDensity -= wakeField * 0.065;
      float sunSample = cloudFbm((skyPos + vec2(-0.035, 0.045)) * 1.85 + lowWind + warp * 0.38);
      float sunlight = clamp((rawDensity - sunSample) * 2.6 + 0.55, 0.0, 1.0);

      vec3 zenithBlue  = vec3(0.776, 0.902, 0.992); // #C6E6FD
      vec3 midSky      = vec3(0.882, 0.949, 0.996); // #E1F2FE
      vec3 horizonIce  = vec3(0.957, 0.976, 1.000); // #F4F9FF

      float hMix = smoothstep(0.0, 0.95, uv.y);
      vec3 sky = mix(horizonIce, midSky, smoothstep(0.0, 0.55, hMix));
      sky = mix(sky, zenithBlue, smoothstep(0.35, 1.0, hMix));

      float cloudMask = smoothstep(0.46, 0.76, rawDensity);
      float textCalm = smoothstep(0.08, 0.58, length(p * vec2(0.7, 1.15)));
      cloudMask *= mix(0.35, 0.92, textCalm) * smoothstep(0.04, 0.45, uv.y);

      vec3 cloudShadow = vec3(0.835, 0.922, 0.988);
      vec3 cloudLit    = vec3(1.000, 1.000, 1.000);
      vec3 cloudColor  = mix(cloudShadow, cloudLit, sunlight);

      color = mix(sky, cloudColor, cloudMask);
    } else {
      // FOOTER: Deep high-contrast midnight-sapphire sky with interactive cerulean clouds
      // Keeps WCAG AAA contrast for white text while visibly parting & swirling under cursor!
      float partedDensity = rawDensity - wakeField * 0.15 + silverRim * 0.09;

      float sunSample = cloudFbm((skyPos + vec2(-0.04, 0.05)) * 2.15 + lowWind + warp * 0.38);
      float sunlight = clamp((partedDensity - sunSample) * 3.0 + 0.54, 0.0, 1.0);

      vec3 deepMidnight = vec3(0.024, 0.098, 0.224); // #061939 deep midnight navy
      vec3 midSapphire  = vec3(0.039, 0.180, 0.384); // #0A2E62 rich royal sapphire
      vec3 upperOcean   = vec3(0.055, 0.255, 0.518); // #0E4184 controlled deep blue

      float skyGrad = clamp(uv.y * 0.80 + uv.x * 0.20, 0.0, 1.0);
      vec3 sky = mix(deepMidnight, midSapphire, smoothstep(0.0, 0.58, skyGrad));
      sky = mix(sky, upperOcean, smoothstep(0.45, 1.0, skyGrad));

      // Soft atmospheric sapphire-cerulean cumulus (never bright white, so text never washes out!)
      float cumulus = smoothstep(0.38, 0.66, partedDensity);
      float highWisps = smoothstep(0.48, 0.74, wispLayer) * 0.28;
      float cloudMask = clamp(cumulus * 0.62 + highWisps, 0.0, 0.65);

      // Extra calm zone behind left headline & subtitle for effortless reading
      vec2 ctaCenter = vec2(-0.24 * aspect, 0.08);
      float distFromHeadline = length((p - ctaCenter) * vec2(0.75, 1.3));
      float headlineCalm = mix(0.32, 1.0, smoothstep(0.10, 0.55, distFromHeadline));
      cloudMask *= headlineCalm;

      vec3 cloudBase  = vec3(0.067, 0.282, 0.565); // #114890 deep cloud underside
      vec3 cloudMid   = vec3(0.114, 0.396, 0.725); // #1D65B9 royal blue cloud body
      vec3 cloudCrest = vec3(0.216, 0.553, 0.878); // #378DE0 soft cerulean crest

      vec3 cloudColor = mix(cloudBase, cloudMid, smoothstep(0.18, 0.62, sunlight));
      cloudColor = mix(cloudColor, cloudCrest, smoothstep(0.55, 0.96, sunlight));

      color = mix(sky, cloudColor, cloudMask);

      // Subtle sky-blue rim shimmer where cursor/tap parts the clouds
      float rimGlow = silverRim * smoothstep(0.32, 0.64, rawDensity);
      color += vec3(0.14, 0.42, 0.72) * rimGlow * 0.42;
      color += vec3(0.04, 0.12, 0.22) * breezeZone * 0.32;
    }

    float grain = hash12(gl_FragCoord.xy);
    color += (grain - 0.5) * 0.008;

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

interface WakeDroplet {
  x: number;
  y: number;
  strength: number;
  radius: number;
}

export default function FluidBlueBackground({
  variant = "hero",
  className = "",
}: FluidBlueBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setWebglSupported(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglSupported(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglSupported(false);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglSupported(false);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uMouseVel = gl.getUniformLocation(program, "u_mouseVel");
    const uMouseActive = gl.getUniformLocation(program, "u_mouseActive");
    const uVariant = gl.getUniformLocation(program, "u_variant");
    const uWakes = gl.getUniformLocation(program, "u_wakes[0]");

    const isFooter = variant === "footer";
    gl.uniform1f(uVariant, isFooter ? 1.0 : 0.0);

    let rafId = 0;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let isActivelyScrolling = false;
    let lastDrawTime = 0;
    let lastWakeSpawn = 0;
    let wakeCursor = 0;

    const wakes: WakeDroplet[] = Array.from({ length: 6 }, () => ({
      x: 0.5,
      y: 0.5,
      strength: 0,
      radius: 0.3,
    }));
    const wakeBuffer = new Float32Array(24);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };
    const mouseVel = { x: 0, y: 0 };
    let targetActive = 0;
    let currentActive = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const maxDpr = window.innerWidth < 768 ? 0.65 : 0.82;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uRes, width, height);
      }
    };

    resize();

    const startTime = performance.now();

    const spawnWake = (nx: number, ny: number, strength: number, radius: number) => {
      wakes[wakeCursor] = { x: nx, y: ny, strength, radius };
      wakeCursor = (wakeCursor + 1) % wakes.length;
    };

    const drawFrame = (now: number) => {
      lastDrawTime = now;
      const elapsed = (now - startTime) * 0.001;

      const prevX = currentMouse.x;
      const prevY = currentMouse.y;

      const lerpRate = isFooter ? 0.09 : 0.04;
      currentMouse.x += (targetMouse.x - currentMouse.x) * lerpRate;
      currentMouse.y += (targetMouse.y - currentMouse.y) * lerpRate;
      currentActive += (targetActive - currentActive) * (isFooter ? 0.08 : 0.035);

      mouseVel.x = mouseVel.x * 0.86 + (currentMouse.x - prevX) * 0.72;
      mouseVel.y = mouseVel.y * 0.86 + (currentMouse.y - prevY) * 0.72;

      let hasActiveWake = false;
      for (let i = 0; i < wakes.length; i++) {
        const w = wakes[i];
        if (w.strength > 0.005) {
          w.strength *= 0.958;
          w.radius = Math.min(0.68, w.radius + 0.0022);
          hasActiveWake = true;
        } else {
          w.strength = 0;
        }
        const base = i * 4;
        wakeBuffer[base] = w.x;
        wakeBuffer[base + 1] = w.y;
        wakeBuffer[base + 2] = w.strength;
        wakeBuffer[base + 3] = w.radius;
      }

      gl.uniform1f(uTime, prefersReducedMotion.matches ? 4.0 : elapsed);
      gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl.uniform2f(uMouseVel, mouseVel.x, mouseVel.y);
      gl.uniform1f(uMouseActive, currentActive);
      if (uWakes) {
        gl.uniform4fv(uWakes, wakeBuffer);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return hasActiveWake;
    };

    const tick = (now: number) => {
      if (!isActivelyScrolling) {
        const anyWake = wakes.some((w) => w.strength > 0.01);
        const minInterval = currentActive > 0.02 || anyWake ? 16 : 33;
        if (now - lastDrawTime >= minInterval) {
          drawFrame(now);
        }
      }
      if (isInViewport && isTabVisible && !prefersReducedMotion.matches) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (prefersReducedMotion.matches) {
        drawFrame(performance.now());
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

    const getNormalizedCoords = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (
        clientY < rect.top - 80 ||
        clientY > rect.bottom + 80 ||
        clientX < rect.left - 80 ||
        clientX > rect.right + 80
      ) {
        return null;
      }
      const nx = Math.min(
        1,
        Math.max(0, (clientX - rect.left) / Math.max(rect.width, 1)),
      );
      const ny = Math.min(
        1,
        Math.max(0, 1.0 - (clientY - rect.top) / Math.max(rect.height, 1)),
      );
      return { nx, ny };
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isActivelyScrolling || !isInViewport) return;
      const coords = getNormalizedCoords(event.clientX, event.clientY);
      if (!coords) {
        targetActive = 0;
        return;
      }

      const prevTargetX = targetMouse.x;
      const prevTargetY = targetMouse.y;
      targetMouse.x = coords.nx;
      targetMouse.y = coords.ny;
      targetActive = 1;

      const now = performance.now();
      const moved = Math.hypot(coords.nx - prevTargetX, coords.ny - prevTargetY);
      if (now - lastWakeSpawn > (isFooter ? 48 : 85) && moved > 0.008) {
        spawnWake(
          coords.nx,
          coords.ny,
          isFooter ? 0.85 : 0.45,
          isFooter ? 0.3 : 0.26,
        );
        lastWakeSpawn = now;
      }
    };

    // Interactive cloud puff ripple on click or mobile tap inside sky/footer!
    const handlePointerDown = (event: PointerEvent) => {
      if (!isInViewport || prefersReducedMotion.matches) return;
      const coords = getNormalizedCoords(event.clientX, event.clientY);
      if (!coords) return;
      targetMouse.x = coords.nx;
      targetMouse.y = coords.ny;
      targetActive = 1;
      spawnWake(
        coords.nx,
        coords.ny,
        isFooter ? 1.15 : 0.65,
        isFooter ? 0.38 : 0.3,
      );
    };

    const handlePointerLeave = () => {
      targetActive = 0;
    };

    let scrollIdleTimer: ReturnType<typeof setTimeout> | null = null;
    const handleWindowScroll = () => {
      isActivelyScrolling = true;
      if (scrollIdleTimer) clearTimeout(scrollIdleTimer);
      scrollIdleTimer = setTimeout(() => {
        isActivelyScrolling = false;
      }, 110);
    };

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        drawFrame(performance.now());
      }, 90);
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? false;
        if (isInViewport) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 },
    );

    observer.observe(container);

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    window.addEventListener("scroll", handleWindowScroll, { passive: true });
    window.addEventListener("blur", handlePointerLeave);
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    drawFrame(performance.now());
    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      if (resizeTimer) clearTimeout(resizeTimer);
      if (scrollIdleTimer) clearTimeout(scrollIdleTimer);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", handleWindowScroll);
      window.removeEventListener("blur", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      className={`${styles.fluidWrapper} ${
        variant === "footer" ? styles.footerVariant : styles.heroVariant
      } ${className}`.trim()}
      aria-hidden="true"
    >
      {webglSupported && (
        <canvas ref={canvasRef} className={styles.fluidCanvas} />
      )}
      <div className={styles.featherOverlay} />
    </div>
  );
}
