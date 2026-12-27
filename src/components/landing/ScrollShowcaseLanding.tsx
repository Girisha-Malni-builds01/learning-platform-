"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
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
import { MathBlock } from "@/components/ui/Math";
import { RobotCadViewport } from "./RobotCadViewport";

export function ScrollShowcaseLanding() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  const [progressNum, setProgressNum] = useState(0);
  const [progressState, setProgressState] = useState<ProgressState | null>(
    null
  );

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setProgressNum(latest);
  });

  useEffect(() => {
    setProgressState(loadProgress());
  }, []);

  // Scroll-choreographed transforms for CAD wireframe overlay
  const cadRotate = useTransform(scrollYProgress, [0, 0.5, 1], [0, 24, 45]);
  const cadScale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.06, 0.96]);
  const scrubberTop = useTransform(scrollYProgress, [0, 1], ["0%", "84%"]);

  const isStage2 = progressNum >= 0.3;

  const amclDone =
    progressState?.projectSteps["warehouse-logistics-2d"]?.length ?? 0;
  const ddrDone =
    progressState?.projectSteps["differential-drive-vision"]?.length ?? 0;
  const avDone =
    progressState?.projectSteps["autonomous-vehicle-stack"]?.length ?? 0;

  const flagshipProjects = [
    {
      code: "PRJ-01 // WAREHOUSE 2D",
      title: "2D Omnidirectional Warehouse Robot",
      href: "/projects/warehouse-logistics-2d",
      cta: "Open Project 1",
      metricLabel: `${amclDone} / 5 modules`,
      progressPct: Math.round((amclDone / 5) * 100),
      equation: String.raw`\mathcal{N}(x; \mu, \Sigma) = \frac{1}{\sqrt{|2\pi\Sigma|}} \exp\left(-\frac{1}{2}(x - \mu)^T \Sigma^{-1} (x - \mu)\right)`,
      summary:
        "Master bivariate Gaussian uncertainty in a 100m × 50m facility, 3-wheel omni-drive Jacobians, RFID likelihood rings, MCL, and Value Iteration.",
      badgeStyle: "border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]",
    },
    {
      code: "PRJ-02 // DDR & STEREO",
      title: "Differential-Drive & Stereo Vision",
      href: "/projects/differential-drive-vision",
      cta: "Open Project 2",
      metricLabel: `${ddrDone} / 4 modules`,
      progressPct: Math.round((ddrDone / 4) * 100),
      equation: String.raw`\dot{\phi}_L = \frac{v_x - \frac{L}{2}\omega}{r}, \quad Z = \frac{B \cdot f}{d}`,
      summary:
        "Implement DDR inverse/forward kinematics, pinhole & stereo triangulation, zero-padded Sobel convolutions, RRT planning, and LineGrid.",
      badgeStyle: "border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6]",
    },
    {
      code: "PRJ-03 // AUTONOMOUS VEHICLE",
      title: "SE(2), LiDAR ICP, PoseSLAM & Quintic",
      href: "/projects/autonomous-vehicle-stack",
      cta: "Open Project 3",
      metricLabel: `${avDone} / 4 modules`,
      progressPct: Math.round((avDone / 4) * 100),
      equation: String.raw`T^{-1} = \begin{bmatrix} R^T & -R^T d \\ \mathbf{0}^T & 1 \end{bmatrix}, \quad J(d) = \int_0^T \left(\frac{d^3 d}{d\tau^3}\right)^2 d\tau + \beta T`,
      summary:
        "Engineer Ackermann kinematics, 200-ray LiDAR SVD ICP, Gauss-Newton PoseSLAM loop closure, and Frenet quintic lane-change splines.",
      badgeStyle: "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]",
    },
  ];

  return (
    <div
      ref={wrapperRef}
      className="-mx-4 -my-6 bg-cad-blueprint text-[#0F172A] sm:-mx-6 lg:-mx-8 lg:-my-8"
    >
      {/* Right-Side Vertical Scroll Progress Scrubber */}
      <aside
        aria-label="Scroll Progress Scrubber"
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex"
      >
        <span
          className="rotate-180 font-mono text-[10px] font-semibold tracking-[0.22em] text-[#2563EB] uppercase"
          style={{ writingMode: "vertical-rl" }}
        >
          SCROLL TO ADVANCE
        </span>

        <div className="relative h-36 w-[3px] rounded-full bg-[#CBD5E1]">
          <motion.div
            style={{ top: scrubberTop }}
            className="absolute left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#FFFFFF] bg-[#2563EB] shadow-xs"
          />
        </div>

        <span className="font-mono text-[10px] tabular-nums text-[#475569]">
          {Math.round(progressNum * 100)}%
        </span>
      </aside>

      {/* Sticky Scroll-Driven CAD Hero */}
      <section className="relative min-h-[165vh]">
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col justify-between overflow-hidden px-6 py-8 sm:px-10 lg:px-14">
          {/* Top Engineering Telemetry Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-md border border-[#E2E5EC] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[11px] font-medium text-[#2563EB] shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                {isStage2
                  ? "STAGE 02 // SENSOR CONE & TELEMETRY"
                  : "STAGE 01 // CAD BLUEPRINT SPECIFICATION"}
              </span>

              <span className="hidden font-mono text-[11px] text-[#64748B] sm:inline">
                AiyaaraRobotics.com • REV 3.0
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px]">
              <Link
                href="/study-plans"
                className="rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-3 py-1.5 font-medium text-[#0F172A] shadow-xs transition-colors hover:border-[#2563EB]"
              >
                Study Plans
              </Link>
              <Link
                href="/labs"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
              >
                <Terminal className="h-3.5 w-3.5" />
                ROS 2 Labs
              </Link>
            </div>
          </div>

          {/* Center Split: Headline + Animated 3D CAD Viewport */}
          <div className="grid flex-1 grid-cols-1 items-center gap-6 py-4 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="space-y-5 lg:col-span-5"
            >
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#5B21B6]">
                <Radar className="h-4 w-4" />
                <span>FIRST-PRINCIPLES AUTONOMY</span>
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                Autonomous Robotics, Engineered From First Principles
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-[#475569] sm:text-base">
                Master spatial Lie groups, bivariate Gaussian localization,
                stereo vision, ROS 2 architectures, and visuomotor policy
                reconstruction inside a crisp CAD-grade learning workbench.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
                >
                  <span>Start Guided Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/study-plans"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-4 py-2.5 font-mono text-xs font-semibold text-[#0F172A] shadow-xs hover:border-[#2563EB]"
                >
                  Browse Study Plans
                </Link>
              </div>
            </motion.div>

            {/* Right 3D CAD Viewport with Framer Motion rotation/zoom */}
            <div className="relative flex h-[320px] items-center justify-center sm:h-[400px] lg:col-span-7 lg:h-[460px]">
              <motion.div
                style={{ scale: cadScale }}
                className="relative h-full w-full overflow-hidden rounded-2xl border border-[#E2E5EC] bg-[#F8FAFC] shadow-xs"
              >
                <RobotCadViewport progress={progressNum} />

                {/* Animated CAD Vector Compass Ring */}
                <motion.svg
                  style={{ rotate: cadRotate }}
                  viewBox="0 0 200 200"
                  className="pointer-events-none absolute right-4 top-4 h-20 w-20 opacity-75"
                  aria-hidden="true"
                >
                  <circle
                    cx="100"
                    cy="100"
                    r="84"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <path
                    d="M100 18 A 82 82 0 0 1 182 100"
                    fill="none"
                    stroke="#5B21B6"
                    strokeWidth="2.5"
                  />
                  <circle cx="100" cy="100" r="3" fill="#2563EB" />
                </motion.svg>

                <div className="pointer-events-none absolute left-4 top-4 font-mono text-[10px] font-semibold text-[#2563EB]">
                  {isStage2
                    ? "VIEW: TOP-DOWN ORTHO // SENSOR SWEEP"
                    : "VIEW: ISO-CAD // SE(3) AIRFRAME"}
                </div>
                <div className="pointer-events-none absolute bottom-4 right-4 font-mono text-[10px] font-semibold text-[#059669]">
                  LATENCY: 2.0ms • 500Hz TORQUE
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Project-First Launchpad */}
      <section className="border-t border-[#E2E5EC] bg-[#F8F9FB] px-6 py-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[1240px] space-y-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
                <Compass className="h-4 w-4" />
                <span>PROJECT-FIRST LAUNCHPAD</span>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Three Flagship Robotics Builds
              </h2>
              <p className="max-w-2xl text-sm text-[#475569]">
                Every module combines interactive CAD sketches, 60 FPS Canvas
                simulations, in-browser NumPy coding labs, and auto-graded
                numerical checks.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/study-plans"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] shadow-xs hover:border-[#2563EB]"
              >
                <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                All Study Plans
              </Link>
              <Link
                href="/system-design"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] shadow-xs hover:border-[#5B21B6]"
              >
                <Cpu className="h-3.5 w-3.5 text-[#5B21B6]" />
                System Design
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {flagshipProjects.map((proj, idx) => (
              <motion.div
                key={proj.code}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] p-6 shadow-xs transition-all duration-150 hover:border-[#2563EB]/50"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${proj.badgeStyle}`}
                    >
                      {proj.code}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#475569]">
                      {proj.metricLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {proj.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      {proj.summary}
                    </p>
                  </div>

                  <MathBlock tex={proj.equation} className="my-0 bg-[#F8F9FB]" />
                </div>

                <div className="mt-6 space-y-3 border-t border-[#E2E5EC] pt-4">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E5EC]">
                    <div
                      className="h-full rounded-full bg-[#059669] transition-all duration-300"
                      style={{ width: `${proj.progressPct}%` }}
                    />
                  </div>

                  <Link
                    href={proj.href}
                    className="flex w-full items-center justify-between rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    <span>{proj.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* ROS 2 Lab Banner */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] p-6 shadow-xs sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]">
                <FlaskConical className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Go Chase It — ROS 2 Jazzy &amp; Gazebo Harmonic Lab
                </h3>
                <p className="text-xs text-[#475569]">
                  1-click GitHub Codespaces devcontainer with live Foxglove
                  WebSocket (<code className="font-mono text-[#2563EB]">ws://localhost:8765</code>) `/tf` and `/scan` visualization.
                </p>
              </div>
            </div>
            <Link
              href="/labs"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2 font-mono text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE]"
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
