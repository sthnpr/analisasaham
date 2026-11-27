"use client";

import React, { useEffect, useRef } from "react";

export function NeuralOrbCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let angle = 0;

    const points: { theta: number; phi: number; speed: number }[] = [];
    const count = 64;
    for (let i = 0; i < count; i++) {
      points.push({
        theta: Math.acos(1 - (2 * (i + 0.5)) / count),
        phi: Math.PI * (1 + Math.sqrt(5)) * i,
        speed: 0.4 + (i % 5) * 0.12,
      });
    }

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.34;

      // Outer orbital rings
      ctx.strokeStyle = "rgba(0, 240, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.28, radius * 0.42, angle * 0.3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(139, 92, 246, 0.2)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.22, radius * 0.48, -angle * 0.25 + 0.8, 0, Math.PI * 2);
      ctx.stroke();

      // Core radial glow
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 1.2);
      grad.addColorStop(0, "rgba(0, 240, 255, 0.22)");
      grad.addColorStop(0.55, "rgba(139, 92, 246, 0.08)");
      grad.addColorStop(1, "rgba(4, 6, 14, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Project 3D points
      const projected = points.map((p) => {
        const phi = p.phi + angle * 0.7;
        const x3d = radius * Math.sin(p.theta) * Math.cos(phi);
        const y3d = radius * Math.cos(p.theta);
        const z3d = radius * Math.sin(p.theta) * Math.sin(phi);

        const scale = 280 / (280 - z3d);
        return {
          x: cx + x3d * scale,
          y: cy + y3d * scale,
          z: z3d,
          alpha: Math.max(0.15, (z3d + radius) / (2 * radius)),
        };
      });

      // Connect nearby nodes
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius * 0.58) {
            const lineAlpha = (1 - dist / (radius * 0.58)) * 0.24 * Math.min(projected[i].alpha, projected[j].alpha);
            ctx.strokeStyle = `rgba(0, 240, 255, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        ctx.fillStyle =
          i % 4 === 0
            ? `rgba(0, 255, 157, ${pt.alpha.toFixed(2)})`
            : i % 3 === 0
              ? `rgba(139, 92, 246, ${pt.alpha.toFixed(2)})`
              : `rgba(0, 240, 255, ${pt.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, i % 5 === 0 ? 2.6 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      angle += 0.008;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className={`w-full h-full ${className}`} />;
}
