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

// Natural atmospheric sky with soft multi-layered drifting cloud vapor & gentle cursor breeze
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
  uniform float u_variant; // 0.0 = daytime clear sky hero, 1.0 = calm deep sky footer

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Smooth value noise for soft natural cloud vapor (no sharp creases)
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
      p = rot * p * 2.08 + vec2(3.7, 1.9);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
    vec2 m = vec2((u_mouse.x - 0.5) * aspect, u_mouse.y - 0.5);

    // Subtle, viscous air-current displacement when cursor glides through sky
    vec2 diff = p - m;
    float dist = length(diff);
    float breezeZone = smoothstep(0.46, 0.0, dist) * u_mouseActive;
    vec2 airPush =
      normalize(diff + vec2(0.0001)) * breezeZone * 0.045 +
      u_mouseVel * breezeZone * 0.14;

    vec2 skyPos = p - airPush;
    float t = u_time;

    // Two natural wind layers at different altitudes (slow, calm drift)
    vec2 lowWind = vec2(t * 0.022, t * 0.004);
    vec2 highWind = vec2(t * 0.036, -t * 0.005);

    // Soft internal turbulence so cloud edges evolve slowly over time
    float warp = cloudFbm(skyPos * 1.4 + lowWind * 0.6);

    float broadLayer = cloudFbm(skyPos * 1.85 + lowWind + warp * 0.35);
    float wispLayer  = cloudFbm(skyPos * 3.3 + highWind - warp * 0.25);

    float rawDensity = broadLayer * 0.72 + wispLayer * 0.28;
    // Cursor gently parts the mist slightly where touched
    rawDensity -= breezeZone * 0.065;

    // Sample slightly toward upper-left "sun" for natural cloud self-shading
    float sunSample = cloudFbm((skyPos + vec2(-0.035, 0.045)) * 1.85 + lowWind + warp * 0.35);
    float sunlight = clamp((rawDensity - sunSample) * 2.6 + 0.55, 0.0, 1.0);

    vec3 color;

    if (u_variant < 0.5) {
      // HERO: Natural clear daytime sky fading seamlessly into page canvas (#F4F9FF)
      vec3 zenithBlue  = vec3(0.776, 0.902, 0.992); // #C6E6FD soft sky top
      vec3 midSky      = vec3(0.882, 0.949, 0.996); // #E1F2FE airy mid sky
      vec3 horizonIce  = vec3(0.957, 0.976, 1.000); // #F4F9FF page canvas

      float hMix = smoothstep(0.0, 0.95, uv.y);
      vec3 sky = mix(horizonIce, midSky, smoothstep(0.0, 0.55, hMix));
      sky = mix(sky, zenithBlue, smoothstep(0.35, 1.0, hMix));

      // Feathered cumulus mist (more visible in upper/outer sky, calm behind center text)
      float cloudMask = smoothstep(0.46, 0.78, rawDensity);
      float textCalm = smoothstep(0.08, 0.58, length(p * vec2(0.7, 1.15)));
      cloudMask *= mix(0.35, 0.92, textCalm) * smoothstep(0.04, 0.45, uv.y);

      vec3 cloudShadow = vec3(0.835, 0.922, 0.988); // soft atmospheric blue underside
      vec3 cloudLit    = vec3(1.000, 1.000, 1.000); // pure sunlit white crest
      vec3 cloudColor  = mix(cloudShadow, cloudLit, sunlight);

      color = mix(sky, cloudColor, cloudMask);
    } else {
      // FOOTER: Calm, natural deep sky blue with soft drifting evening mist
      vec3 baseDeep   = vec3(0.059, 0.255, 0.510); // #0F4182
      vec3 upperSky   = vec3(0.075, 0.435, 0.753); // #136FC0
      vec3 sky = mix(baseDeep, upperSky, smoothstep(0.0, 1.0, uv.y * 0.85 + uv.x * 0.15));

      float cloudMask = smoothstep(0.47, 0.80, rawDensity) * 0.42;
      vec3 mistShadow = vec3(0.145, 0.525, 0.847);
      vec3 mistLit    = vec3(0.720, 0.905, 0.995);
      vec3 mistColor  = mix(mistShadow, mistLit, sunlight);

      color = mix(sky, mistColor, cloudMask);
      // Very subtle warm air-glow around cursor
      color += vec3(0.03, 0.08, 0.13) * breezeZone;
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

    gl.uniform1f(uVariant, variant === "footer" ? 1.0 : 0.0);

    let rafId = 0;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let isActivelyScrolling = false;
    let lastDrawTime = 0;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };
    const mouseVel = { x: 0, y: 0 };
    let targetActive = 0;
    let currentActive = 0;
    let containerRect = container.getBoundingClientRect();

    const resize = () => {
      containerRect = container.getBoundingClientRect();
      const maxDpr = window.innerWidth < 768 ? 0.65 : 0.82;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const width = Math.max(1, Math.floor(containerRect.width * dpr));
      const height = Math.max(1, Math.floor(containerRect.height * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uRes, width, height);
      }
    };

    resize();

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      lastDrawTime = now;
      const elapsed = (now - startTime) * 0.001;

      const prevX = currentMouse.x;
      const prevY = currentMouse.y;

      // Slow, gentle air inertia so cursor breeze feels natural rather than reactive/digital
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.04;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.04;
      currentActive += (targetActive - currentActive) * 0.035;

      mouseVel.x = mouseVel.x * 0.88 + (currentMouse.x - prevX) * 0.6;
      mouseVel.y = mouseVel.y * 0.88 + (currentMouse.y - prevY) * 0.6;

      gl.uniform1f(uTime, prefersReducedMotion.matches ? 4.0 : elapsed);
      gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl.uniform2f(uMouseVel, mouseVel.x, mouseVel.y);
      gl.uniform1f(uMouseActive, currentActive);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (now: number) => {
      // Yield GPU frame budget completely while user is actively scrolling
      if (!isActivelyScrolling) {
        const minInterval = currentActive > 0.02 ? 16 : 33;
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

    const handlePointerMove = (event: PointerEvent) => {
      if (isActivelyScrolling || !isInViewport) return;
      const rect = container.getBoundingClientRect();
      if (
        event.clientY < rect.top - 100 ||
        event.clientY > rect.bottom + 100
      ) {
        targetActive = 0;
        return;
      }
      targetMouse.x = Math.min(
        1,
        Math.max(0, (event.clientX - rect.left) / Math.max(rect.width, 1)),
      );
      targetMouse.y = Math.min(
        1,
        Math.max(
          0,
          1.0 - (event.clientY - rect.top) / Math.max(rect.height, 1),
        ),
      );
      targetActive = 1;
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
