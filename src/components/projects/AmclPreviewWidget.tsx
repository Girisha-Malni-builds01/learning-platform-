"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";

type ScenarioMode = "clean" | "noisy";

export function AmclPreviewWidget() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scenario, setScenario] = useState<ScenarioMode>("clean");
  const [running, setRunning] = useState(false);
  const [simTime, setSimTime] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(226, 229, 236, 0.9)";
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

    ctx.fillStyle = "#E2E8F0";
    ctx.strokeStyle = "#94A3B8";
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

    const trueX = 52 + progress * 240;
    const trueY = 95 + slipOffset * 0.4;
    const minSpread = scenario === "noisy" ? 14 : 5;
    const spread = Math.max(minSpread, 95 * Math.exp(-progress * 3.2));

    ctx.strokeStyle = "rgba(37, 99, 235, 0.25)";
    ctx.lineWidth = 1;
    for (let b = 0; b < 12; b++) {
      const ang = (b / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(trueX, trueY);
      ctx.lineTo(trueX + Math.cos(ang) * 46, trueY + Math.sin(ang) * 46);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(217, 119, 6, 0.85)";
    for (let i = 0; i < 90; i++) {
      const a = (i * 137.508 * Math.PI) / 180;
      const r = ((i * 29) % 100) / 100;
      const px = trueX + Math.cos(a) * r * spread + (scenario === "noisy" ? Math.sin(i) * 4 : 0);
      const py = trueY + Math.sin(a) * r * spread * 0.72;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const estX = trueX - (1 - progress) * (scenario === "noisy" ? 16 : 8);
    const estY = trueY + (1 - progress) * (scenario === "noisy" ? 9 : 4);
    ctx.strokeStyle = "#2563EB";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(estX, estY, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(trueX, trueY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }, [simTime, scenario]);

  useEffect(() => {
    if (!running) return;
    let frameId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setSimTime((prev) => {
        const next = prev + dt * 2.0;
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
    if (simTime >= 10) setSimTime(0);
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setSimTime(0);
  };

  return (
    <div className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
          WHERE IS THE ROBOT?
        </span>
        <span className="font-mono text-[11px] font-semibold tabular-nums text-[#2563EB]">
          t = {simTime.toFixed(1)}s / 10.0s
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              setScenario("clean");
              setSimTime(0);
              setRunning(false);
            }}
            className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
              scenario === "clean"
                ? "bg-[#FFFFFF] text-[#0F172A] shadow-xs"
                : "text-[#64748B] hover:text-[#0F172A]"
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
                ? "bg-[#FFFFFF] text-[#B45309] shadow-xs"
                : "text-[#64748B] hover:text-[#0F172A]"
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
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E5EC] bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSimulate}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-2.5 py-1 font-mono text-[11px] font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Play className="h-3 w-3" />
            Simulate
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#E2E5EC] bg-[#F8FAFC]">
        <canvas ref={canvasRef} width={360} height={190} className="h-44 w-full object-cover" />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[10px] text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#059669]" />
          True Robot Pose
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#D97706]" />
          Particles (N=500)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-[#2563EB]" />
          Estimated Mean
        </span>
      </div>
    </div>
  );
}
