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
  const [stepIndex, setStepIndex] = useState(0); // 0..7 -> 01/08..08/08
  const [paramN, setParamN] = useState(10);
  const [paramK, setParamK] = useState(4);
  const [angleDeg, setAngleDeg] = useState(90);

  const totalSteps = problem.vizSteps.length;

  useEffect(() => {
    setStepIndex(0);
  }, [problem.slug]);

  // When Pyodide returns fresh output, jump to the final verification step
  useEffect(() => {
    if (latestOutput) {
      setStepIndex(totalSteps - 1);
    }
  }, [latestOutput, totalSteps]);

  const stepLabel = `${String(stepIndex + 1).padStart(2, "0")}/${String(
    totalSteps
  ).padStart(2, "0")}`;

  const handleReplay = () => {
    setStepIndex(0);
  };

  const handleNext = () => {
    setStepIndex((prev) => (prev + 1) % totalSteps);
  };

  // Compute 3D projection for rotation-3d
  const rotationSvg = useMemo(() => {
    const t = (stepIndex + 1) / totalSteps;
    const rad = ((angleDeg * Math.PI) / 180) * t;
    const cx = 170;
    const cy = 95;
    const scale = 54;

    // Simple isometric 3D -> 2D projection
    const project = (x: number, y: number, z: number) => ({
      px: cx + (x - y) * 0.866 * scale,
      py: cy + (x + y) * 0.35 * scale - z * scale,
    });

    const origin = project(0, 0, 0);
    const xAxis = project(1.15, 0, 0);
    const yAxis = project(0, 1.15, 0);
    const zAxis = project(0, 0, 1.15);

    const vIn = project(1, 0, 0);
    const rx = latestOutput && stepIndex === totalSteps - 1 ? latestOutput[0] ?? Math.cos(rad) : Math.cos(rad);
    const ry = latestOutput && stepIndex === totalSteps - 1 ? latestOutput[1] ?? Math.sin(rad) : Math.sin(rad);
    const rz = latestOutput && stepIndex === totalSteps - 1 ? latestOutput[2] ?? 0 : 0;
    const vOut = project(rx, ry, rz);

    return { origin, xAxis, yAxis, zAxis, vIn, vOut, rx, ry, rz };
  }, [angleDeg, latestOutput, stepIndex, totalSteps]);

  // Compute Gaussian curves for kalman-1d
  const kalmanSvg = useMemo(() => {
    const gauss = (x: number, mu: number, sigma: number) =>
      Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));

    const postMu = latestOutput ? latestOutput[1] ?? 2.9 : 2.0 + 0.9 * ((stepIndex + 1) / totalSteps);
    const postSigma = latestOutput ? Math.sqrt(Math.max(0.08, latestOutput[2] ?? 0.375)) : Math.max(0.45, 1.2 - 0.08 * stepIndex);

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
    <div className="border-t border-[#22272B] bg-[#0B0D0E]">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#22272B] bg-[#121517] px-4 py-2">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3F4F6] hover:text-[#22C55E] transition-colors cursor-pointer"
        >
          <span>Visualization</span>
          {collapsed ? (
            <ChevronUp className="h-3.5 w-3.5 text-[#9CA3AF]" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-[#9CA3AF]" />
          )}
        </button>

        {!collapsed && (
          <div className="flex flex-wrap items-center gap-2.5">
            {problem.vizType === "rotation-3d" && (
              <>
                <label className="flex items-center gap-1.5 font-mono text-[11px] text-[#9CA3AF]">
                  <span>θ={angleDeg}°</span>
                  <input
                    type="range"
                    min={15}
                    max={180}
                    step={15}
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(Number(e.target.value))}
                    className="h-1 w-16 accent-[#10B981] cursor-pointer"
                  />
                </label>

                <div className="flex items-center rounded-md border border-[#22272B] bg-[#0B0D0E] p-0.5 font-mono text-[10px]">
                  {(["euler", "quat"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onMethodChange(m)}
                      className={`rounded px-2 py-0.5 capitalize transition-colors cursor-pointer ${
                        activeMethod === m
                          ? "bg-[#181C1F] text-[#10B981]"
                          : "text-[#6B7280] hover:text-[#F3F4F6]"
                      }`}
                    >
                      {m === "euler" ? "Euler" : "Quat"}
                    </button>
                  ))}
                </div>
              </>
            )}

            {problem.vizType !== "rotation-3d" && (
              <div className="flex items-center gap-2.5 font-mono text-[11px] text-[#9CA3AF]">
                <label className="flex items-center gap-1.5">
                  <span>N={paramN}</span>
                  <input
                    type="range"
                    min={6}
                    max={16}
                    value={paramN}
                    onChange={(e) => setParamN(Number(e.target.value))}
                    className="h-1 w-14 accent-[#10B981] cursor-pointer"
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
                    className="h-1 w-14 accent-[#10B981] cursor-pointer"
                  />
                </label>
              </div>
            )}

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1 rounded border border-[#22272B] bg-[#0B0D0E] px-2 py-1 font-mono text-[10px] text-[#9CA3AF] hover:border-[#2E353B] hover:text-[#F3F4F6] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Replay
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 rounded border border-[#22272B] bg-[#0B0D0E] px-2 py-1 font-mono text-[10px] text-[#F3F4F6] hover:border-[#10B981]/40 hover:text-[#22C55E] cursor-pointer"
              >
                Next
                <SkipForward className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Canvas + Scrubber */}
      {!collapsed && (
        <div className="space-y-2.5 p-3.5">
          <div className="relative overflow-hidden rounded-lg border border-[#22272B] bg-[#121517] bg-grid-subtle">
            {problem.vizType === "rotation-3d" && (
              <svg viewBox="0 0 340 165" className="h-40 w-full">
                {/* World Axes */}
                <line
                  x1={rotationSvg.origin.px}
                  y1={rotationSvg.origin.py}
                  x2={rotationSvg.xAxis.px}
                  y2={rotationSvg.xAxis.py}
                  stroke="#EF4444"
                  strokeOpacity="0.6"
                  strokeWidth="1.25"
                />
                <line
                  x1={rotationSvg.origin.px}
                  y1={rotationSvg.origin.py}
                  x2={rotationSvg.yAxis.px}
                  y2={rotationSvg.yAxis.py}
                  stroke="#10B981"
                  strokeOpacity="0.6"
                  strokeWidth="1.25"
                />
                <line
                  x1={rotationSvg.origin.px}
                  y1={rotationSvg.origin.py}
                  x2={rotationSvg.zAxis.px}
                  y2={rotationSvg.zAxis.py}
                  stroke="#3B82F6"
                  strokeOpacity="0.7"
                  strokeWidth="1.25"
                />

                {/* Input Vector v */}
                <line
                  x1={rotationSvg.origin.px}
                  y1={rotationSvg.origin.py}
                  x2={rotationSvg.vIn.px}
                  y2={rotationSvg.vIn.py}
                  stroke="#9CA3AF"
                  strokeDasharray="3 3"
                  strokeWidth="1.5"
                />
                <circle cx={rotationSvg.vIn.px} cy={rotationSvg.vIn.py} r="3" fill="#9CA3AF" />

                {/* Rotated Vector v_rot */}
                <line
                  x1={rotationSvg.origin.px}
                  y1={rotationSvg.origin.py}
                  x2={rotationSvg.vOut.px}
                  y2={rotationSvg.vOut.py}
                  stroke="#22C55E"
                  strokeWidth="2.2"
                />
                <circle cx={rotationSvg.vOut.px} cy={rotationSvg.vOut.py} r="4" fill="#22C55E" />

                <text x="12" y="20" fill="#9CA3AF" fontSize="10" fontFamily="monospace">
                  {`v_rot = [${rotationSvg.rx.toFixed(2)}, ${rotationSvg.ry.toFixed(2)}, ${rotationSvg.rz.toFixed(2)}]`}
                </text>
                <text x="12" y="34" fill="#10B981" fontSize="10" fontFamily="monospace">
                  {`mode=${activeMethod}`}
                </text>
              </svg>
            )}

            {problem.vizType === "kalman-1d" && (
              <svg viewBox="0 0 340 165" className="h-40 w-full">
                <line x1="20" y1="136" x2="320" y2="136" stroke="#2E353B" strokeWidth="1" />
                <path d={kalmanSvg.priorPath} fill="none" stroke="#9CA3AF" strokeWidth="1.4" strokeDasharray="3 3" />
                <path d={kalmanSvg.measPath} fill="none" stroke="#F59E0B" strokeWidth="1.4" />
                <path d={kalmanSvg.postPath} fill="none" stroke="#10B981" strokeWidth="2.2" />
                <text x="14" y="20" fill="#9CA3AF" fontSize="10" fontFamily="monospace">
                  Prior (dashed) • Meas (amber) • Post (emerald)
                </text>
                <text x="14" y="34" fill="#22C55E" fontSize="10" fontFamily="monospace">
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
                            ? "#10B981"
                            : isGoal
                              ? "#22C55E"
                              : isObs
                                ? "#EF4444"
                                : isFrontier
                                  ? "#10B981"
                                  : "#0B0D0E"
                        }
                        fillOpacity={isObs ? 0.35 : isFrontier ? 0.2 : 1}
                        stroke="#22272B"
                        strokeWidth="1"
                      />
                    );
                  })
                )}
              </svg>
            )}
          </div>

          {/* Bottom Scrubber & Caption */}
          <div className="flex items-center gap-3">
            <StepCounter value={stepLabel} />
            <input
              type="range"
              min={0}
              max={totalSteps - 1}
              value={stepIndex}
              onChange={(e) => setStepIndex(Number(e.target.value))}
              aria-label="Visualization step scrubber"
              className="h-1 flex-1 accent-[#10B981] cursor-pointer"
            />
          </div>
          <p className="font-mono text-[11px] text-[#9CA3AF]">
            {problem.vizSteps[stepIndex]?.caption}
          </p>
        </div>
      )}
    </div>
  );
}
