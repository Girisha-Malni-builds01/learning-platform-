"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Cpu,
  FlaskConical,
  Layers,
  Radar,
  Terminal,
} from "lucide-react";
import { loadProgress, ProgressState } from "@/lib/progress";
import { RobotCadViewport } from "./RobotCadViewport";

function CompassHudRing({ headingDeg }: { headingDeg: number }) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg
      viewBox="0 0 360 360"
      className="pointer-events-none h-[300px] w-[300px] sm:h-[380px] sm:w-[380px]"
      aria-hidden="true"
    >
      <circle
        cx="180"
        cy="180"
        r="164"
        fill="none"
        stroke="#06B6D4"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <circle
        cx="180"
        cy="180"
        r="142"
        fill="none"
        stroke="#10B981"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
      {ticks.map((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        const isMajor = deg % 90 === 0;
        const isMed = deg % 30 === 0;
        const rOuter = 164;
        const rInner = isMajor ? 148 : isMed ? 154 : 159;
        const x1 = 180 + Math.cos(rad) * rInner;
        const y1 = 180 + Math.sin(rad) * rInner;
        const x2 = 180 + Math.cos(rad) * rOuter;
        const y2 = 180 + Math.sin(rad) * rOuter;
        return (
          <g key={deg}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isMajor ? "#06B6D4" : "#64748B"}
              strokeWidth={isMajor ? "1.75" : "1"}
              strokeOpacity={isMajor ? "0.9" : "0.55"}
            />
            {isMajor && (
              <text
                x={180 + Math.cos(rad) * 134}
                y={180 + Math.sin(rad) * 134 + 3}
                textAnchor="middle"
                fill="#06B6D4"
                fontSize="10"
                fontFamily="monospace"
              >
                {deg === 0 ? "000°" : `${deg}°`}
              </text>
            )}
          </g>
        );
      })}
      <text
        x="180"
        y="34"
        textAnchor="middle"
        fill="#10B981"
        fontSize="10"
        fontFamily="monospace"
      >
        HDG {String(Math.round(headingDeg) % 360).padStart(3, "0")}°
      </text>
    </svg>
  );
}

export function ScrollShowcaseLanding() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [headingDeg, setHeadingDeg] = useState(42);
  const [progressState, setProgressState] = useState<ProgressState | null>(
    null
  );

  useEffect(() => {
    setProgressState(loadProgress());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(totalScrollable, Math.max(0, -rect.top));
      setScrollProgress(scrolled / totalScrollable);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeadingDeg((h) => (h + 0.6) % 360);
    }, 80);
    return () => window.clearInterval(id);
  }, []);

  const isDarkHud = scrollProgress >= 0.34;
  const activeStage =
    scrollProgress < 0.34 ? 1 : scrollProgress < 0.72 ? 2 : 3;

  const jumpToStage = (stage: 1 | 2 | 3) => {
    const el = wrapperRef.current;
    if (!el) return;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetFrac = stage === 1 ? 0 : stage === 2 ? 0.5 : 0.92;
    const top =
      el.getBoundingClientRect().top + window.scrollY + totalScrollable * targetFrac;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const amclDone =
    progressState?.projectSteps["amcl-warehouse-localization"]?.length ?? 0;
  const paperDone =
    progressState?.paperSteps["diffusion-policy"]?.length ?? 0;
  const rodriguesSolved =
    progressState?.solvedProblems.includes("so3-rodrigues-rotation") ||
    progressState?.solvedProblems.includes("rodrigues-rotation-formula");

  const flagshipProjects = [
    {
      code: "PRJ-01 // LOCALIZATION",
      title: "Autonomous Lidar Localization (AMCL)",
      href: "/projects/amcl-warehouse-localization",
      cta: "Launch 2D Particle Sim",
      metricLabel: `${amclDone} / 7 modules`,
      progressPct: Math.round((amclDone / 7) * 100),
      equation: "p(z_t | x_t, m) = z_hit · N(d; 0, σ²) + z_rand / z_max",
      summary:
        "Implement differential-drive odometry, likelihood fields, low-variance resampling, and KLD-adaptive particle scaling.",
      accent: "text-[#06B6D4] border-[#06B6D4]/35 bg-[#06B6D4]/10",
    },
    {
      code: "PRJ-02 // LIE GROUPS",
      title: "SO(3) Spatial Kinematics & Rodrigues",
      href: "/problems/so3-rodrigues-rotation",
      cta: "Open 3D Frame IDE",
      metricLabel: rodriguesSolved ? "1 / 1 solved" : "0 / 1 solved",
      progressPct: rodriguesSolved ? 100 : 0,
      equation: "R(k, θ) = I + sin(θ)[k]× + (1 − cos(θ))[k]×²",
      summary:
        "Write closed-form exponential maps on SO(3) in NumPy, execute in Pyodide WASM, and verify 3D frame transforms live.",
      accent: "text-[#10B981] border-[#10B981]/35 bg-[#10B981]/10",
    },
    {
      code: "PRJ-03 // EMBODIED AI",
      title: "Diffusion Policy Reconstruction",
      href: "/papers/diffusion-policy",
      cta: "Assemble & Train",
      metricLabel: `${paperDone} / 8 steps`,
      progressPct: Math.round((paperDone / 8) * 100),
      equation: "x_{t−1} = √ᾱ_{t−1} · x̂_0 + √(1 − ᾱ_{t−1}) · ε_θ(x_t, O_t, t)",
      summary:
        "Reconstruct SpatialSoftmax encoders, FiLM-conditioned 1D Temporal U-Nets, and 10Hz DDIM samplers from Chi et al.",
      accent: "text-[#F59E0B] border-[#F59E0B]/35 bg-[#F59E0B]/10",
    },
  ];

  return (
    <div
      ref={wrapperRef}
      className={`-mx-4 -my-6 sm:-mx-6 lg:-mx-8 lg:-my-8 transition-colors duration-500 ${
        isDarkHud ? "bg-flight-hud text-[#F3F4F6]" : "bg-cad-blueprint text-[#111827]"
      }`}
    >
      {/* Right-Side Vertical Scroll Scrubber Bar */}
      <aside
        aria-label="Scroll Stage Scrubber"
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex"
      >
        <span
          className={`writing-mode-vertical rotate-180 font-mono text-[10px] tracking-[0.22em] uppercase ${
            isDarkHud ? "text-[#06B6D4]" : "text-[#2563EB]"
          }`}
          style={{ writingMode: "vertical-rl" }}
        >
          SCROLL TO ACTIVATE
        </span>

        <div
          className={`relative h-36 w-[3px] overflow-hidden rounded-full ${
            isDarkHud ? "bg-[#141C2E]" : "bg-[#D6D6CE]"
          }`}
        >
          <div
            className={`w-full rounded-full transition-all duration-150 ${
              isDarkHud ? "bg-[#06B6D4]" : "bg-[#2563EB]"
            }`}
            style={{ height: `${Math.max(12, Math.round(scrollProgress * 100))}%` }}
          />
        </div>

        <div className="flex flex-col gap-1.5 font-mono text-[10px]">
          {([1, 2, 3] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => jumpToStage(st)}
              className={`rounded px-1.5 py-0.5 transition-colors cursor-pointer ${
                activeStage === st
                  ? isDarkHud
                    ? "bg-[#06B6D4]/20 text-[#06B6D4] font-semibold"
                    : "bg-[#2563EB]/15 text-[#2563EB] font-semibold"
                  : isDarkHud
                    ? "text-[#64748B] hover:text-[#F3F4F6]"
                    : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              0{st}
            </button>
          ))}
        </div>
      </aside>

      {/* STAGE 1 & STAGE 2: Sticky Choreographed 3D CAD -> Top-Down HUD */}
      <section className="relative min-h-[190vh]">
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col justify-between overflow-hidden px-6 py-8 sm:px-10 lg:px-14">
          {/* Top Telemetry Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium ${
                  isDarkHud
                    ? "border-[#06B6D4]/30 bg-[#141C2E] text-[#06B6D4]"
                    : "border-[#D6D6CE] bg-[#F4F4F0]/90 text-[#2563EB]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                    isDarkHud ? "bg-[#10B981]" : "bg-[#2563EB]"
                  }`}
                />
                {isDarkHud
                  ? "STAGE 02 // FLIGHT-DECK TELEMETRY HUD"
                  : "STAGE 01 // CAD BLUEPRINT SPECIFICATION"}
              </span>

              <span
                className={`hidden font-mono text-[11px] sm:inline ${
                  isDarkHud ? "text-[#94A3B8]" : "text-[#4B5563]"
                }`}
              >
                AiyaaraRobotics.com • REV 2.4
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px]">
              <Link
                href="/study-plans"
                className={`rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                  isDarkHud
                    ? "border-[#1E293B] bg-[#141C2E] text-[#F3F4F6] hover:border-[#06B6D4]/50"
                    : "border-[#D6D6CE] bg-white/80 text-[#111827] hover:border-[#2563EB]"
                }`}
              >
                Study Plans
              </Link>
              <Link
                href="/labs"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  isDarkHud
                    ? "bg-[#10B981] text-[#052e1e] hover:bg-[#22C55E]"
                    : "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                ROS 2 Labs
              </Link>
            </div>
          </div>

          {/* Center Interactive Split: Copy + 3D Three.js CAD / Top-Down HUD */}
          <div className="grid flex-1 grid-cols-1 items-center gap-6 py-4 lg:grid-cols-12">
            {/* Left Copy Column */}
            <div className="space-y-5 lg:col-span-5">
              {!isDarkHud ? (
                <>
                  <div className="font-mono text-xs uppercase tracking-widest text-[#2563EB]">
                    FIRST-PRINCIPLES AUTONOMY
                  </div>
                  <h1 className="font-display text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                    Autonomous Robotics, Engineered From First Principles
                  </h1>
                  <p className="max-w-lg text-sm leading-relaxed text-[#374151] sm:text-base">
                    Master rigid-body Lie groups, LiDAR SLAM, real-time ROS 2
                    architectures, and visuomotor diffusion policies in
                    interactive browser workspaces.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="/study-plans"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
                    >
                      <span>Explore Curriculum</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => jumpToStage(2)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#D6D6CE] bg-white/75 px-4 py-2.5 font-mono text-xs font-medium text-[#111827] hover:border-[#2563EB] cursor-pointer"
                    >
                      Activate Sensor HUD ↓
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#06B6D4]">
                    <Radar className="h-4 w-4" />
                    <span>MULTI-SENSOR FUSION &amp; SWEEP</span>
                  </div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F4F6] sm:text-4xl">
                    Top-Down Perception &amp; Deterministic Control Loops
                  </h2>
                  <p className="max-w-lg text-sm leading-relaxed text-[#94A3B8]">
                    Fuse 20Hz LiDAR scans, 30Hz stereo disparity, and 500Hz IMU
                    preintegration inside deterministic latency budgets.
                  </p>

                  {/* Live HUD Telemetry Readout Grid */}
                  <div className="grid grid-cols-3 gap-2.5 pt-2">
                    <div className="rounded-lg border border-[#1E293B] bg-[#141C2E]/90 p-3">
                      <div className="font-mono text-[10px] text-[#06B6D4]">
                        LIDAR
                      </div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#F3F4F6]">
                        20.0 Hz
                      </div>
                      <div className="font-mono text-[10px] text-[#10B981]">
                        360° LOCK
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#1E293B] bg-[#141C2E]/90 p-3">
                      <div className="font-mono text-[10px] text-[#F59E0B]">
                        STEREO
                      </div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#F3F4F6]">
                        30.0 Hz
                      </div>
                      <div className="font-mono text-[10px] text-[#F59E0B]">
                        VIO SYNC
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#1E293B] bg-[#141C2E]/90 p-3">
                      <div className="font-mono text-[10px] text-[#EF4444]">
                        RADAR
                      </div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#F3F4F6]">
                        50.0 Hz
                      </div>
                      <div className="font-mono text-[10px] text-[#94A3B8]">
                        DOPPLER OK
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right 3D Three.js CAD / Top-Down HUD Viewport */}
            <div className="relative flex h-[320px] items-center justify-center sm:h-[400px] lg:col-span-7 lg:h-[460px]">
              <div
                className={`relative h-full w-full overflow-hidden rounded-2xl border transition-colors duration-500 ${
                  isDarkHud
                    ? "border-[#1E293B] bg-[#0D1321]/80 shadow-[0_0_50px_-15px_rgba(6,182,212,0.25)]"
                    : "border-[#D6D6CE] bg-[#F4F4F0]/60 shadow-sm"
                }`}
              >
                <RobotCadViewport
                  progress={scrollProgress}
                  isDarkHud={isDarkHud}
                />

                {/* Stage 2 Compass HUD Overlay */}
                {isDarkHud && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <CompassHudRing headingDeg={headingDeg} />
                  </div>
                )}

                {/* Corner CAD / Telemetry Annotations */}
                <div
                  className={`pointer-events-none absolute left-3.5 top-3.5 font-mono text-[10px] ${
                    isDarkHud ? "text-[#06B6D4]" : "text-[#2563EB]"
                  }`}
                >
                  {isDarkHud
                    ? "VIEW: TOP-DOWN ORTHO // CONTOUR + FAN"
                    : "VIEW: ISO-CAD // SE(3) AIRFRAME"}
                </div>
                <div
                  className={`pointer-events-none absolute bottom-3.5 right-3.5 font-mono text-[10px] ${
                    isDarkHud ? "text-[#10B981]" : "text-[#111827]"
                  }`}
                >
                  {isDarkHud
                    ? "FAN: LIDAR / STEREO / RADAR"
                    : "VECTOR ARCS: NOMINAL"}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Stage Indicator Bar */}
          <div
            className={`flex items-center justify-between border-t pt-3 font-mono text-[11px] ${
              isDarkHud
                ? "border-[#1E293B] text-[#94A3B8]"
                : "border-[#D6D6CE] text-[#4B5563]"
            }`}
          >
            <span>
              LATENCY BUDGET: 2.0ms CONTROL • 10.0ms PLANNER • 500Hz TORQUE
            </span>
            <button
              type="button"
              onClick={() => jumpToStage(3)}
              className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                isDarkHud ? "text-[#10B981]" : "text-[#2563EB]"
              }`}
            >
              Skip to Flagship Launchpad ↓
            </button>
          </div>
        </div>
      </section>

      {/* STAGE 3: Project-First Launchpad (Dark Flight-Deck Surface #0D1321) */}
      <section className="relative border-t border-[#1E293B] bg-[#0D1321] px-6 py-16 text-[#F3F4F6] sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[1240px] space-y-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#10B981]">
                <Compass className="h-4 w-4" />
                <span>STAGE 03 // PROJECT-FIRST LAUNCHPAD</span>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
                Three Flagship Robotics Builds
              </h2>
              <p className="max-w-2xl text-sm text-[#94A3B8]">
                Jump directly into browser-executed NumPy kernels, live 2D/3D
                simulations, and ROS 2 &amp; Gazebo architecture labs.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/study-plans"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#141C2E] px-3.5 py-2 text-xs font-medium text-[#F3F4F6] hover:border-[#06B6D4]/50"
              >
                <Layers className="h-3.5 w-3.5 text-[#06B6D4]" />
                All Study Plans
              </Link>
              <Link
                href="/system-design"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#141C2E] px-3.5 py-2 text-xs font-medium text-[#F3F4F6] hover:border-[#10B981]/50"
              >
                <Cpu className="h-3.5 w-3.5 text-[#10B981]" />
                System Design
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {flagshipProjects.map((proj) => (
              <div
                key={proj.code}
                className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#141C2E] p-6 transition-all duration-150 hover:border-[#06B6D4]/50"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${proj.accent}`}
                    >
                      {proj.code}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#94A3B8]">
                      {proj.metricLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#F3F4F6]">
                      {proj.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                      {proj.summary}
                    </p>
                  </div>

                  {/* Equation Covered */}
                  <div className="rounded-lg border border-[#1E293B] bg-[#0D1321] px-3 py-2.5 font-mono text-[11px] text-[#06B6D4]">
                    {proj.equation}
                  </div>
                </div>

                <div className="mt-6 space-y-3 pt-4 border-t border-[#1E293B]">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0D1321]">
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                      style={{ width: `${proj.progressPct}%` }}
                    />
                  </div>

                  <Link
                    href={proj.href}
                    className="flex w-full items-center justify-between rounded-lg bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-[#052e1e] transition-colors hover:bg-[#22C55E]"
                  >
                    <span>{proj.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Quick ROS 2 Lab Banner */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#1E293B] bg-[#141C2E] p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#06B6D4]/30 bg-[#0D1321] text-[#06B6D4]">
                <FlaskConical className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Go Chase It — ROS 2 Jazzy &amp; Gazebo Harmonic Lab
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  1-click GitHub Codespaces devcontainer with live Foxglove
                  WebSocket (<code className="font-mono text-[#06B6D4]">ws://localhost:8765</code>) `/tf` and `/scan` visualization.
                </p>
              </div>
            </div>
            <Link
              href="/labs"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-4 py-2 font-mono text-xs font-semibold text-[#06B6D4] hover:bg-[#06B6D4]/20"
            >
              Open ROS 2 Lab
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
