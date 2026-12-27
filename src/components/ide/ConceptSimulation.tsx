"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ConceptSimulationSpec } from "@/types/curriculum";

export function ConceptSimulation({ spec }: { spec: ConceptSimulationSpec }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const s of spec.sliders) init[s.key] = s.defaultValue;
    return init;
  });

  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      const v = valuesRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Light #F8FAFC CAD Canvas Background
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

      if (spec.mode === "warehouse-gaussian" || spec.mode === "gaussian-ellipse") {
        const isWh = spec.mode === "warehouse-gaussian";
        const cx = isWh ? ((v.muX ?? 50) / 100) * w : w / 2;
        const cy = isWh ? h - ((v.muY ?? 25) / 50) * h : h / 2;

        let sx = (v.sigmaX ?? 1.2) * 34;
        let sy = (v.sigmaY ?? 0.5) * 34;
        let rad = ((v.theta ?? 35) * Math.PI) / 180;

        if (isWh) {
          const varX = v.varX ?? 40;
          const covXY = v.covXY ?? 35;
          const l1 = Math.max(4, varX + covXY);
          const l2 = Math.max(4, varX - covXY);
          sx = Math.sqrt(l1) * 6.2;
          sy = Math.sqrt(l2) * 6.2;
          rad = covXY > 0 ? Math.PI / 4 : 0;

          ctx.fillStyle = "rgba(217, 119, 6, 0.55)";
          for (let i = 0; i < 180; i++) {
            const a = (i * 137.508 * Math.PI) / 180;
            const rNorm = Math.sqrt(((i * 31) % 100) / 100) * 1.8;
            const lx = Math.cos(a) * sx * rNorm;
            const ly = Math.sin(a) * sy * rNorm;
            const px = cx + lx * Math.cos(-rad) - ly * Math.sin(-rad);
            const py = cy + lx * Math.sin(-rad) + ly * Math.cos(-rad);
            ctx.fillRect(px, py, 1.8, 1.8);
          }
        }

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-rad);

        ctx.strokeStyle = "rgba(37, 99, 235, 0.5)";
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, sx * 2, sy * 2, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(5, 150, 105, 0.14)";
        ctx.strokeStyle = "#059669";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, sx, sy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(
          isWh
            ? `100m×50m • 1m: 5,000 cells | 10cm: 500,000 cells | N=500`
            : `1σ / 2σ Ellipse • Major=${(sx / 34).toFixed(1)}m`,
          10,
          18
        );
      } else if (spec.mode === "omni-wheels") {
        const vx = v.vx ?? 0.8;
        const vy = v.vy ?? 0.4;
        const r = v.r ?? 0.2;
        const cx = w / 2;
        const cy = h / 2;

        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 48, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#2563EB";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + vx * 42, cy - vy * 42);
        ctx.stroke();

        const omegas: number[] = [];
        for (let i = 0; i < 3; i++) {
          const th = (i * 2 * Math.PI) / 3;
          const wx = cx + Math.cos(th) * 48;
          const wy = cy - Math.sin(th) * 48;
          const wRate = (-Math.sin(th) * vx + Math.cos(th) * vy) / r;
          omegas.push(wRate);

          ctx.fillStyle = "#059669";
          ctx.beginPath();
          ctx.arc(wx, wy, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(
          `ω = [${omegas.map((x) => x.toFixed(2)).join(", ")}] rad/s`,
          10,
          18
        );
      } else if (spec.mode === "rfid-likelihood") {
        const z = v.z ?? 4.0;
        const sigma = v.sigma ?? 1.0;
        const bx = w / 2;
        const by = h / 2;
        const pxPerM = 11;

        ctx.strokeStyle = "rgba(220, 38, 38, 0.55)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(bx, by, 8 * pxPerM, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = "rgba(5, 150, 105, 0.55)";
        ctx.lineWidth = Math.max(4, sigma * pxPerM);
        ctx.beginPath();
        ctx.arc(bx, by, z * pxPerM, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1;

        ctx.fillStyle = "#D97706";
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(
          `Beacon z=${z.toFixed(1)}m (σ=${sigma.toFixed(1)}m) • Cutoff R_max=8.0m`,
          10,
          18
        );
      } else if (spec.mode === "mcl-particles") {
        const step = v.step ?? 7;
        const motionSigma = v.motionSigma ?? 2.0;
        const prog = step / 14;
        const tx = 40 + prog * (w - 80);
        const ty = h / 2;
        const spread = Math.max(8, (1 - prog * 0.8) * motionSigma * 22);

        ctx.fillStyle = "rgba(217, 119, 6, 0.75)";
        for (let i = 0; i < 120; i++) {
          const a = (i * 137.5 * Math.PI) / 180;
          const r = ((i * 19) % 100) / 100;
          ctx.fillRect(
            tx + Math.cos(a) * r * spread,
            ty + Math.sin(a) * r * spread * 0.7,
            2,
            2
          );
        }
        ctx.fillStyle = "#059669";
        ctx.beginPath();
        ctx.arc(tx, ty, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(`Aisle Step ${step}/14 • N=500 MCL Cloud`, 10, 18);
      } else if (spec.mode === "ddr-kinematics") {
        const vx = v.vx ?? 0.2;
        const omega = v.omega ?? 0.3;
        const cx = w / 2;
        const cy = h / 2;

        ctx.strokeStyle = "#2563EB";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 30; i++) {
          const dt = i * 0.12;
          const rad = Math.abs(omega) > 0.05 ? vx / omega : vx / 0.05;
          const x = cx + Math.sin(omega * dt) * rad * 20;
          const y = cy - (1 - Math.cos(omega * dt)) * rad * 20;
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.fillStyle = "#059669";
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(`v_x=${vx.toFixed(2)} m/s • ω=${omega.toFixed(2)} rad/s`, 10, 18);
      } else if (spec.mode === "lidar-corridor") {
        const rx = w / 2 + (v.x ?? 0) * 28;
        const ry = h / 2 - (v.y ?? 0) * 28;
        const th = ((v.theta ?? 10) * Math.PI) / 180;

        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2;
        ctx.strokeRect(30, 32, w - 60, h - 64);

        ctx.strokeStyle = "rgba(37, 99, 235, 0.35)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 40; i++) {
          const rel = -((100 * Math.PI) / 180) + (i / 39) * ((200 * Math.PI) / 180);
          const ang = th + rel;
          const dx = Math.cos(ang);
          const dy = -Math.sin(ang);
          const txMax = dx > 0 ? (w - 30 - rx) / dx : dx < 0 ? (30 - rx) / dx : 999;
          const tyMax = dy > 0 ? (h - 32 - ry) / dy : dy < 0 ? (32 - ry) / dy : 999;
          const dist = Math.min(txMax, tyMax);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + dx * dist, ry + dy * dist);
          ctx.stroke();
        }
        ctx.fillStyle = "#2563EB";
        ctx.beginPath();
        ctx.arc(rx, ry, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(
          `200-Ray 200° FOV • Pose (${(v.x ?? 0).toFixed(1)}, ${(v.y ?? 0).toFixed(1)}, ${v.theta ?? 10}°)`,
          10,
          18
        );
      } else if (spec.mode === "se2-poseslam") {
        const drift = v.drift ?? 1.4;
        const loopW = v.loopWeight ?? 0.8;
        const postScale = Math.max(0.25, 1 - loopW * 0.72);

        ctx.strokeStyle = "#D97706";
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.ellipse(w / 2 + 40, h / 2, drift * 42, drift * 26, 0.2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.strokeStyle = "#059669";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
          w / 2,
          h / 2,
          drift * 42 * postScale,
          drift * 26 * postScale,
          0.2,
          0,
          Math.PI * 2
        );
        ctx.stroke();

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(
          `Pre-Loop (Amber) vs Post-Loop (Emerald) • Collapse=${Math.round((1 - postScale) * 100)}%`,
          10,
          18
        );
      } else if (spec.mode === "quintic-lane") {
        const dg = v.dg ?? 3.5;
        const sg = v.sg ?? 30;
        ctx.strokeStyle = "#2563EB";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const d = dg * (10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5);
          const px = 28 + u * (w - 56);
          const py = h - 35 - (d / 5.0) * (h - 70);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(`Quintic Lane Change • d_g=${dg.toFixed(1)}m, s_g=${sg}m`, 10, 18);
      } else {
        const f = v.focal ?? 600;
        const B = v.baseline ?? 0.15;
        const d = v.disparity ?? 24;
        const z = (f * B) / Math.max(1, d);

        ctx.strokeStyle = "#2563EB";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const disp = 4 + (i / 80) * 76;
          const depth = (f * B) / disp;
          const sx = 24 + (i / 80) * (w - 48);
          const sy = h - 22 - Math.min(1, depth / 18) * (h - 50);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();

        const markerX = 24 + ((d - 4) / 76) * (w - 48);
        const markerY = h - 22 - Math.min(1, z / 18) * (h - 50);
        ctx.fillStyle = "#059669";
        ctx.beginPath();
        ctx.arc(markerX, markerY, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#0F172A";
        ctx.font = "11px monospace";
        ctx.fillText(`Depth Z = f·B / d = ${z.toFixed(2)} m`, 12, 20);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [spec.mode]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs space-y-3.5"
    >
      <div className="border-b border-[#E2E5EC] pb-2.5">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#059669]">
          MODALITY 02 // 60 FPS PARAMETER SIMULATION
        </span>
        <h3 className="font-display text-sm font-semibold text-[#0F172A]">
          {spec.title}
        </h3>
        <p className="mt-0.5 text-xs text-[#475569]">{spec.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="overflow-hidden rounded-lg border border-[#E2E5EC] bg-[#F8FAFC] lg:col-span-8">
          <canvas
            ref={canvasRef}
            width={440}
            height={200}
            className="h-48 w-full object-cover"
          />
        </div>

        <div className="space-y-3 lg:col-span-4">
          {spec.sliders.map((s) => (
            <label key={s.key} className="block space-y-1">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#475569]">{s.label}</span>
                <span className="tabular-nums font-semibold text-[#2563EB]">
                  {values[s.key]} {s.unit}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={values[s.key]}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [s.key]: Number(e.target.value),
                  }))
                }
                className="h-1.5 w-full accent-[#2563EB] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
