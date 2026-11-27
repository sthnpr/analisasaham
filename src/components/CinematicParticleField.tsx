"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  // Normalized 3D coordinates for 4 scroll formations
  x0: number; y0: number; z0: number; // Helix / DNA
  x1: number; y1: number; z1: number; // Constellation / Lattice
  x2: number; y2: number; z2: number; // Morphing Torus Vortex
  x3: number; y3: number; z3: number; // Converging Core
  size: number;
  color: string;
  phase: number;
}

const COLORS = ["#00ff9d", "#f5c542", "#00f0ff", "#a78bfa", "#34d399"];

export function CinematicParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = 420;
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 10;
      const strand = i % 2 === 0 ? 1 : -1;

      // Formation 0: Double Helix / Rising Market Wave
      const x0 = Math.cos(t) * 150 * strand + (Math.sin(i * 3.1) * 18);
      const y0 = ((i / count) - 0.5) * 460;
      const z0 = Math.sin(t) * 150 * strand;

      // Formation 1: Constellation Sphere / Network
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r1 = 190 + (i % 5) * 14;
      const x1 = r1 * Math.sin(phi) * Math.cos(theta);
      const y1 = r1 * Math.cos(phi);
      const z1 = r1 * Math.sin(phi) * Math.sin(theta);

      // Formation 2: 3D Morphing Torus (inspired by ref-3d-anim)
      const u = (i / count) * Math.PI * 2 * 13;
      const v = (i / count) * Math.PI * 2;
      const R = 165;
      const rTube = 62;
      const x2 = (R + rTube * Math.cos(u)) * Math.cos(v);
      const y2 = (R + rTube * Math.cos(u)) * Math.sin(v);
      const z2 = rTube * Math.sin(u);

      // Formation 3: Precision Target / Converged Core
      const ring = (i % 4) * 55 + 45;
      const ang3 = (i / count) * Math.PI * 2 * 7;
      const x3 = Math.cos(ang3) * ring;
      const y3 = Math.sin(ang3) * ring * 0.65;
      const z3 = Math.sin(ang3 * 2) * 50;

      particles.push({
        x0, y0, z0,
        x1, y1, z1,
        x2, y2, z2,
        x3, y3, z3,
        size: i % 9 === 0 ? 2.8 : i % 3 === 0 ? 1.9 : 1.3,
        color: COLORS[i % COLORS.length],
        phase: i * 0.13,
      });
    }

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let time = 0;
    let animId = 0;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const stage = scrollProgress * 3; // 0 -> 3 across 4 sections

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Position center slightly right on desktop for editorial left-aligned text
      const cx = w >= 1024 ? w * 0.68 : w * 0.5;
      const cy = h * 0.5;

      const rotY = time * 0.32 + mouseX * 0.35 + scrollProgress * 1.4;
      const rotX = Math.sin(time * 0.2) * 0.22 + mouseY * 0.25;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected: { x: number; y: number; z: number; size: number; color: string; alpha: number }[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let lx = 0;
        let ly = 0;
        let lz = 0;

        if (stage < 1) {
          lx = lerp(p.x0, p.x1, stage);
          ly = lerp(p.y0, p.y1, stage);
          lz = lerp(p.z0, p.z1, stage);
        } else if (stage < 2) {
          const t = stage - 1;
          lx = lerp(p.x1, p.x2, t);
          ly = lerp(p.y1, p.y2, t);
          lz = lerp(p.z1, p.z2, t);
        } else {
          const t = stage - 2;
          lx = lerp(p.x2, p.x3, t);
          ly = lerp(p.y2, p.y3, t);
          lz = lerp(p.z2, p.z3, t);
        }

        // Subtle organic breathing
        lx += Math.sin(time * 1.2 + p.phase) * 5;
        ly += Math.cos(time * 1.1 + p.phase) * 5;

        // 3D rotation
        const rx = lx * cosY - lz * sinY;
        const rz1 = lx * sinY + lz * cosY;
        const ry = ly * cosX - rz1 * sinX;
        const rz = ly * sinX + rz1 * cosX;

        const fov = 540;
        const scale = fov / Math.max(120, fov - rz);
        const sx = cx + rx * scale;
        const sy = cy + ry * scale;
        const alpha = Math.min(0.95, Math.max(0.12, (rz + 240) / 460));

        projected.push({ x: sx, y: sy, z: rz, size: p.size * scale, color: p.color, alpha });
      }

      // Draw constellation connections in stage ~1
      if (stage > 0.35 && stage < 1.85) {
        const linkStrength = 1 - Math.abs(stage - 1) * 0.9;
        ctx.lineWidth = 0.7;
        for (let i = 0; i < projected.length; i += 3) {
          const a = projected[i];
          for (let j = i + 3; j < Math.min(projected.length, i + 36); j += 3) {
            const b = projected[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 78) {
              const op = (1 - dist / 78) * 0.22 * linkStrength;
              ctx.strokeStyle = `rgba(0, 255, 157, ${op.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw particles
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(0.8, pt.size), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      time += 0.012;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen opacity-90"
    />
  );
}
