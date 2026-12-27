"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import { ProblemDefinition } from "@/data/problems";
import { StepCounter } from "@/components/ui/DesignPrimitives";

interface ProblemVisualizerProps {
  problem: ProblemDefinition;
  latestOutput: number[] | null;
  activeMethod: string;
  onMethodChange: (method: "euler" | "quat") => void;
}

export function ProblemVisualizer({
  problem,
  latestOutput,
  activeMethod,
  onMethodChange,
}: ProblemVisualizerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [paramN, setParamN] = useState(10);
  const [paramK, setParamK] = useState(4);
  const [angleDeg, setAngleDeg] = useState(90);

  const totalSteps = problem.vizSteps.length;

  useEffect(() => {
    setStepIndex(0);
  }, [problem.slug]);

  useEffect(() => {
    if (latestOutput) setStepIndex(totalSteps - 1);
  }, [latestOutput, totalSteps]);

  const stepLabel = `${String(stepIndex + 1).padStart(2, "0")}/${String(
    totalSteps
  ).padStart(2, "0")}`;

  const rotationSvg = useMemo(() => {
    const t = (stepIndex + 1) / totalSteps;
    const rad = ((angleDeg * Math.PI) / 180) * t;
    const cx = 170;
    const cy = 95;
    const scale = 54;

    const project = (x: number, y: number, z: number) => ({
      px: cx + (x - y) * 0.866 * scale,
      py: cy + (x + y) * 0.35 * scale - z * scale,
    });

    const origin = project(0, 0, 0);
    const xAxis = project(1.15, 0, 0);
    const yAxis = project(0, 1.15, 0);
    const zAxis = project(0, 0, 1.15);
    const vIn = project(1, 0, 0);

    const rx =
      latestOutput && stepIndex === totalSteps - 1
        ? latestOutput[0] ?? Math.cos(rad)
        : Math.cos(rad);
    const ry =
      latestOutput && stepIndex === totalSteps - 1
        ? latestOutput[1] ?? Math.sin(rad)
        : Math.sin(rad);
    const rz =
      latestOutput && stepIndex === totalSteps - 1 ? latestOutput[2] ?? 0 : 0;
    const vOut = project(rx, ry, rz);

    return { origin, xAxis, yAxis, zAxis, vIn, vOut, rx, ry, rz };
  }, [angleDeg, latestOutput, stepIndex, totalSteps]);

  const kalmanSvg = useMemo(() => {
    const gauss = (x: number, mu: number, sigma: number) =>
      Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));

    const postMu = latestOutput
      ? latestOutput[1] ?? 2.9
      : 2.0 + 0.9 * ((stepIndex + 1) / totalSteps);
    const postSigma = latestOutput
      ? Math.sqrt(Math.max(0.08, latestOutput[2] ?? 0.375))
      : Math.max(0.45, 1.2 - 0.08 * stepIndex);

    const buildPath = (mu: number, sigma: number) => {
      const pts: string[] = [];
      for (let i = 0; i <= 60; i++) {
        const xVal = -1 + (i / 60) * 7;
        const yVal = gauss(xVal, mu, sigma);
        const sx = 24 + (i / 60) * 292;
        const sy = 136 - yVal * 95;
        pts.push(`${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`);
      }
      return pts.join(" ");
    };

    return {
      priorPath: buildPath(2.0, 1.15),
      measPath: buildPath(3.2, 0.72),
      postPath: buildPath(postMu, postSigma),
      postMu,
    };
  }, [latestOutput, stepIndex, totalSteps]);

  return (
    <div className="border-t border-[#E2E5EC] bg-[#FFFFFF]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5EC] bg-[#F8F9FB] px-4 py-2">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors cursor-pointer"
        >
          <span>Visualization</span>
          {collapsed ? (
            <ChevronUp className="h-3.5 w-3.5 text-[#64748B]" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
          )}
        </button>

        {!collapsed && (
          <div className="flex flex-wrap items-center gap-2.5">
            {problem.vizType === "rotation-3d" ? (
              <>
                <label className="flex items-center gap-1.5 font-mono text-[11px] text-[#475569]">
                  <span>θ={angleDeg}°</span>
                  <input
                    type="range"
                    min={15}
                    max={180}
                    step={15}
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(Number(e.target.value))}
                    className="h-1 w-16 accent-[#2563EB] cursor-pointer"
                  />
                </label>

                <div className="flex items-center rounded-md border border-[#E2E5EC] bg-[#FFFFFF] p-0.5 font-mono text-[10px]">
                  {(["euler", "quat"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onMethodChange(m)}
                      className={`rounded px-2 py-0.5 capitalize transition-colors cursor-pointer ${
                        activeMethod === m
                          ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {m === "euler" ? "Euler" : "Quat"}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2.5 font-mono text-[11px] text-[#475569]">
                <label className="flex items-center gap-1.5">
                  <span>N={paramN}</span>
                  <input
                    type="range"
                    min={6}
                    max={16}
                    value={paramN}
                    onChange={(e) => setParamN(Number(e.target.value))}
                    className="h-1 w-14 accent-[#2563EB] cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  <span>k={paramK}</span>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    value={paramK}
                    onChange={(e) => setParamK(Number(e.target.value))}
                    className="h-1 w-14 accent-[#2563EB] cursor-pointer"
                  />
                </label>
              </div>
            )}

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setStepIndex(0)}
                className="inline-flex items-center gap-1 rounded border border-[#E2E5EC] bg-[#FFFFFF] px-2 py-1 font-mono text-[10px] text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Replay
              </button>
              <button
                type="button"
                onClick={() => setStepIndex((prev) => (prev + 1) % totalSteps)}
                className="inline-flex items-center gap-1 rounded border border-[#E2E5EC] bg-[#FFFFFF] px-2 py-1 font-mono text-[10px] font-medium text-[#2563EB] hover:border-[#2563EB] cursor-pointer"
              >
                Next
                <SkipForward className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="space-y-2.5 p-3.5">
          <div className="relative overflow-hidden rounded-lg border border-[#E2E5EC] bg-[#F8FAFC] bg-grid-subtle">
            {problem.vizType === "rotation-3d" && (
              <svg viewBox="0 0 340 165" className="h-40 w-full">
                <line x1={rotationSvg.origin.px} y1={rotationSvg.origin.py} x2={rotationSvg.xAxis.px} y2={rotationSvg.xAxis.py} stroke="#DC2626" strokeOpacity="0.65" strokeWidth="1.25" />
                <line x1={rotationSvg.origin.px} y1={rotationSvg.origin.py} x2={rotationSvg.yAxis.px} y2={rotationSvg.yAxis.py} stroke="#059669" strokeOpacity="0.65" strokeWidth="1.25" />
                <line x1={rotationSvg.origin.px} y1={rotationSvg.origin.py} x2={rotationSvg.zAxis.px} y2={rotationSvg.zAxis.py} stroke="#2563EB" strokeOpacity="0.7" strokeWidth="1.25" />
                <line x1={rotationSvg.origin.px} y1={rotationSvg.origin.py} x2={rotationSvg.vIn.px} y2={rotationSvg.vIn.py} stroke="#64748B" strokeDasharray="3 3" strokeWidth="1.5" />
                <circle cx={rotationSvg.vIn.px} cy={rotationSvg.vIn.py} r="3" fill="#64748B" />
                <line x1={rotationSvg.origin.px} y1={rotationSvg.origin.py} x2={rotationSvg.vOut.px} y2={rotationSvg.vOut.py} stroke="#2563EB" strokeWidth="2.2" />
                <circle cx={rotationSvg.vOut.px} cy={rotationSvg.vOut.py} r="4" fill="#2563EB" />
                <text x="12" y="20" fill="#0F172A" fontSize="10" fontFamily="monospace">
                  {`v_rot = [${rotationSvg.rx.toFixed(2)}, ${rotationSvg.ry.toFixed(2)}, ${rotationSvg.rz.toFixed(2)}]`}
                </text>
                <text x="12" y="34" fill="#2563EB" fontSize="10" fontFamily="monospace">
                  {`mode=${activeMethod}`}
                </text>
              </svg>
            )}

            {problem.vizType === "kalman-1d" && (
              <svg viewBox="0 0 340 165" className="h-40 w-full">
                <line x1="20" y1="136" x2="320" y2="136" stroke="#CBD5E1" strokeWidth="1" />
                <path d={kalmanSvg.priorPath} fill="none" stroke="#64748B" strokeWidth="1.4" strokeDasharray="3 3" />
                <path d={kalmanSvg.measPath} fill="none" stroke="#D97706" strokeWidth="1.4" />
                <path d={kalmanSvg.postPath} fill="none" stroke="#059669" strokeWidth="2.2" />
                <text x="14" y="20" fill="#475569" fontSize="10" fontFamily="monospace">
                  Prior (dashed) • Meas (amber) • Post (emerald)
                </text>
                <text x="14" y="34" fill="#059669" fontSize="10" fontFamily="monospace">
                  {`x_post = ${kalmanSvg.postMu.toFixed(3)}`}
                </text>
              </svg>
            )}

            {problem.vizType === "astar-grid" && (
              <svg viewBox="0 0 340 165" className="h-40 w-full">
                {Array.from({ length: 6 }).map((_, r) =>
                  Array.from({ length: 10 }).map((__, c) => {
                    const isObs = (r === 2 && c >= 3 && c <= 6) || (r === 4 && c === 5);
                    const isStart = r === 1 && c === 1;
                    const isGoal = r === 4 && c === 8;
                    const isFrontier = !isObs && c <= stepIndex + 2 && r >= 1 && r <= 4;
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={45 + c * 25}
                        y={16 + r * 22}
                        width="22"
                        height="19"
                        rx="3"
                        fill={
                          isStart
                            ? "#2563EB"
                            : isGoal
                              ? "#059669"
                              : isObs
                                ? "#FECACA"
                                : isFrontier
                                  ? "#DBEAFE"
                                  : "#FFFFFF"
                        }
                        stroke="#CBD5E1"
                        strokeWidth="1"
                      />
                    );
                  })
                )}
              </svg>
            )}
          </div>

          <div className="flex items-center gap-3">
            <StepCounter value={stepLabel} />
            <input
              type="range"
              min={0}
              max={totalSteps - 1}
              value={stepIndex}
              onChange={(e) => setStepIndex(Number(e.target.value))}
              aria-label="Visualization step scrubber"
              className="h-1 flex-1 accent-[#2563EB] cursor-pointer"
            />
          </div>
          <p className="font-mono text-[11px] text-[#475569]">
            {problem.vizSteps[stepIndex]?.caption}
          </p>
        </div>
      )}
    </div>
  );
}
