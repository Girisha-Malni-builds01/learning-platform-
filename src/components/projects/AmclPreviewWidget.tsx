"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";

type ScenarioMode = "clean" | "noisy";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function AmclPreviewWidget() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scenario, setScenario] = useState<ScenarioMode>("clean");
  const [running, setRunning] = useState(false);
  const [simTime, setSimTime] = useState(0); // 0..10s

  // Draw current simulation frame based on simTime and scenario
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#0B0D0E";
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = "rgba(34, 39, 43, 0.45)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 24) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 24) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Warehouse racks / obstacles
    ctx.fillStyle = "#181C1F";
    ctx.strokeStyle = "#2E353B";
    const obstacles = [
      [26, 20, 92, 26],
      [190, 20, 120, 26],
      [26, 144, 110, 26],
      [205, 144, 105, 26],
    ];
    for (const [ox, oy, ow, oh] of obstacles) {
      ctx.fillRect(ox, oy, ow, oh);
      ctx.strokeRect(ox, oy, ow, oh);
    }

    const progress = Math.min(1, simTime / 10);
    const slipOffset =
      scenario === "noisy" ? Math.sin(progress * Math.PI * 3) * 10 : 0;

    // True robot pose moving through corridor
    const trueX = 52 + progress * 240;
    const trueY = 95 + slipOffset * 0.4;

    // Convergence spread shrinks from 95px -> 6px (clean) or 14px (noisy)
    const minSpread = scenario === "noisy" ? 14 : 5;
    const spread = Math.max(minSpread, 95 * Math.exp(-progress * 3.2));

    // Deterministic pseudo-random particles for crisp rendering
    const particles: Particle[] = [];
    for (let i = 0; i < 90; i++) {
      const a = (i * 137.508 * Math.PI) / 180;
      const r = ((i * 29) % 100) / 100;
      const px = trueX + Math.cos(a) * r * spread + (scenario === "noisy" ? Math.sin(i) * 4 : 0);
      const py = trueY + Math.sin(a) * r * spread * 0.72;
      particles.push({ x: px, y: py, vx: 0, vy: 0 });
    }

    // LiDAR scan rays from true pose
    ctx.strokeStyle = "rgba(16, 185, 129, 0.18)";
    ctx.lineWidth = 1;
    for (let b = 0; b < 12; b++) {
      const ang = (b / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(trueX, trueY);
      ctx.lineTo(trueX + Math.cos(ang) * 46, trueY + Math.sin(ang) * 46);
      ctx.stroke();
    }

    // Draw particles
    ctx.fillStyle = "rgba(245, 158, 11, 0.85)";
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Estimated mean pose
    const estX = trueX - (1 - progress) * (scenario === "noisy" ? 16 : 8);
    const estY = trueY + (1 - progress) * (scenario === "noisy" ? 9 : 4);
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(estX, estY, 8, 0, Math.PI * 2);
    ctx.stroke();

    // True robot pose
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.arc(trueX, trueY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#F3F4F6";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }, [simTime, scenario]);

  // Animation loop t = 0..10s
  useEffect(() => {
    if (!running) return;
    let frameId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setSimTime((prev) => {
        const next = prev + dt * 2.0; // 5s real-time for 10s sim
        if (next >= 10) {
          setRunning(false);
          return 10;
        }
        return next;
      });
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [running]);

  const handleSimulate = () => {
    if (simTime >= 10) {
      setSimTime(0);
    }
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setSimTime(0);
  };

  return (
    <div className="rounded-xl border border-[#22272B] bg-[#121517] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
          WHERE IS THE ROBOT?
        </span>
        <span className="font-mono text-[11px] tabular-nums text-[#10B981]">
          t = {simTime.toFixed(1)}s / 10.0s
        </span>
      </div>

      {/* Scenario Preset Toggle + Simulate */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center rounded-lg border border-[#22272B] bg-[#0B0D0E] p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              setScenario("clean");
              setSimTime(0);
              setRunning(false);
            }}
            className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
              scenario === "clean"
                ? "bg-[#181C1F] text-[#F3F4F6]"
                : "text-[#6B7280] hover:text-[#F3F4F6]"
            }`}
          >
            Clean Corridor
          </button>
          <button
            type="button"
            onClick={() => {
              setScenario("noisy");
              setSimTime(0);
              setRunning(false);
            }}
            className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
              scenario === "noisy"
                ? "bg-[#181C1F] text-[#F59E0B]"
                : "text-[#6B7280] hover:text-[#F3F4F6]"
            }`}
          >
            Noisy Wheel Slip
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset simulation"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#22272B] bg-[#0B0D0E] text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSimulate}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#10B981]/35 bg-[#10B981]/15 px-2.5 py-1 font-mono text-[11px] font-medium text-[#22C55E] hover:bg-[#10B981]/25 cursor-pointer"
          >
            <Play className="h-3 w-3" />
            Simulate
          </button>
        </div>
      </div>

      {/* Mini 2D Canvas */}
      <div className="overflow-hidden rounded-lg border border-[#22272B] bg-[#0B0D0E]">
        <canvas
          ref={canvasRef}
          width={360}
          height={190}
          className="h-44 w-full object-cover"
        />
      </div>

      {/* Legend Dots */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[10px] text-[#9CA3AF]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
          True Robot Pose
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
          Particles (N=500)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-[#10B981]" />
          Estimated Mean
        </span>
      </div>
    </div>
  );
}
