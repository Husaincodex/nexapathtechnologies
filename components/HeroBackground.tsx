"use client";

import { useEffect, useRef } from "react";

type Props = { color?: string };

type StarNode = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
};

export default function HeroBackground({ color = "45,212,191" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = Boolean(
      (navigator as { connection?: { saveData?: boolean } }).connection?.saveData,
    );
    let w = 0;
    let h = 0;
    let raf = 0;
    let time = 0;
    let isVisible = true;
    let lastFrameAt = 0;
    let compactMobile = window.innerWidth < 640;
    const staticMode = reduceMotion || saveData;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };

    // Soft floating depth nodes concentrated nicely across canvas
    const nodes: StarNode[] = Array.from({ length: 30 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41 + 17) % 100) / 100,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.00018 + (i % 5) * 0.00005)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.00014 + (i % 4) * 0.00004)),
      r: 1.4 + (i % 3) * 0.85,
      phase: i * 0.7,
    }));

    // Preallocate projected coordinates once to prevent per-frame GC churn
    const pxCoords = nodes.map((n) => ({ x: 0, y: 0, r: n.r, pulse: 0.5 }));

    const resize = () => {
      compactMobile = window.innerWidth < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = parent.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: MouseEvent) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.ty = e.clientY / Math.max(window.innerHeight, 1);
      mouse.active = true;
    };

    const drawRibbon = (
      baseYRatio: number,
      amp: number,
      freq: number,
      speed: number,
      phaseShift: number,
      strokeColor: string,
      widthPx: number,
    ) => {
      ctx.beginPath();
      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = u * w;
        const tilt = (u - 0.5) * h * -0.14;
        const mousePull = (mouse.y - 0.5) * 28 * Math.sin(u * Math.PI);
        const py =
          h * baseYRatio +
          tilt +
          mousePull +
          Math.sin(u * Math.PI * freq + time * speed + phaseShift) * amp +
          Math.cos(u * Math.PI * (freq * 0.6) - time * (speed * 0.7)) * (amp * 0.45);
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = widthPx;
      ctx.stroke();
    };

    const draw = (now = 0) => {
      if (compactMobile && !staticMode && lastFrameAt > 0 && now - lastFrameAt < 32) {
        if (isVisible && !document.hidden) {
          raf = requestAnimationFrame(draw);
        } else {
          raf = 0;
        }
        return;
      }
      lastFrameAt = now;

      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      if (!staticMode) time += compactMobile ? 0.022 : 0.016;

      // Flowing harmonic energy ribbons
      drawRibbon(0.56, 34, 2.4, 1.05, 0, `rgba(${color},0.16)`, 1.6);
      drawRibbon(0.52, 42, 2.1, 0.85, 1.4, "rgba(6,182,212,0.14)", 1.3);
      drawRibbon(0.6, 28, 2.8, 1.25, 2.7, "rgba(245,158,11,0.10)", 1.1);

      // Update and project constellation coordinates in place
      const activeCount = compactMobile ? 16 : nodes.length;
      for (let i = 0; i < activeCount; i++) {
        const n = nodes[i];
        if (!staticMode) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
          if (n.y < 0.05 || n.y > 0.95) n.vy *= -1;
        }
        const p = pxCoords[i];
        p.x = n.x * w + (mouse.x - 0.5) * 16;
        p.y = n.y * h + (mouse.y - 0.5) * 12;
        p.pulse = 0.55 + Math.sin(time * 1.8 + n.phase) * 0.45;
      }

      const maxDist = Math.min(w, h) * 0.19;
      const maxDistSq = maxDist * maxDist;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < activeCount; i++) {
        const a = pxCoords[i];
        for (let j = i + 1; j < activeCount; j++) {
          const b = pxCoords[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(${color},${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < activeCount; i++) {
        const p = pxCoords[i];
        ctx.fillStyle = `rgba(${color},${(0.28 + p.pulse * 0.28).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!staticMode && isVisible && !document.hidden) {
        raf = requestAnimationFrame(draw);
      } else {
        raf = 0;
      }
    };

    const startIfVisible = () => {
      if (!staticMode && isVisible && !document.hidden && raf === 0) {
        raf = requestAnimationFrame(draw);
      }
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              if (isVisible) startIfVisible();
            },
            { threshold: 0.01 },
          )
        : null;
    observer?.observe(parent);

    const onVisibilityChange = () => {
      if (!document.hidden) startIfVisible();
    };

    const onResize = () => {
      resize();
      if (staticMode) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        draw();
      } else {
        startIfVisible();
      }
    };

    resize();
    draw();
    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}
    />
  );
}
