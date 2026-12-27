"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  Terminal,
  X,
} from "lucide-react";
import {
  PROJECT_TRACKS,
  ProjectTrack,
  ROBOTICS_MATH_TRACKS,
  SPECIALIZATION_TRACKS,
  StudyTrack,
} from "@/data/study-plans";
import {
  ProjectIllustration,
  StudyTrackIcon,
} from "@/components/icons/RoboticsSvgIcons";
import {
  Button,
  DifficultyBadge,
  MonoTag,
  ProgressBar,
  StepCounter,
} from "@/components/ui/DesignPrimitives";

type SectionFilter = "all" | "math" | "specializations" | "projects";

export function StudyPlansDashboard() {
  const [filter, setFilter] = useState<SectionFilter>("all");
  const [selectedTrack, setSelectedTrack] = useState<StudyTrack | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectTrack | null>(
    null
  );
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({
    "sla-01": true,
    "sla-02": true,
    "pf-01": true,
    "pf-02": true,
    "cd-01": true,
    "no-01": true,
    "ck-01": true,
    "ck-02": true,
    "cse-01": true,
    "slam-01": true,
    "mp-01": true,
    "rl-01": true,
  });

  const mathTotals = useMemo(() => {
    const total = ROBOTICS_MATH_TRACKS.reduce((s, t) => s + t.problemCount, 0);
    const done = ROBOTICS_MATH_TRACKS.reduce((s, t) => s + t.completedCount, 0);
    return { total, done };
  }, []);

  const toggleProblem = (id: string) => {
    setCompletedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div className="flex flex-col gap-5 border-b border-[#E2E5EC] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#2563EB]">
            <span>CURRICULUM</span>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#475569]">ROBOTICS ENGINEERING</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Study Plans
          </h1>
          <p className="max-w-2xl text-sm text-[#475569]">
            Structured robotics math, domain specializations, and hands-on
            simulation-to-hardware projects built for autonomous systems
            engineers.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <div className="flex items-center gap-3 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] px-3.5 py-2.5 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-6 text-xs">
                <span className="text-[#475569]">Math Foundations</span>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#0F172A]">
                  {mathTotals.done}/{mathTotals.total}
                </span>
              </div>
              <ProgressBar
                value={mathTotals.done}
                max={mathTotals.total}
                className="w-44"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section Filter Pills with layoutId */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: "All Tracks" },
            { key: "math", label: "Robotics Math" },
            { key: "specializations", label: "Specializations" },
            { key: "projects", label: "Projects Grid" },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`relative rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]"
                  : "border-[#E2E5EC] bg-[#FFFFFF] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="study-filter-pill"
                  className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-[#2563EB]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Section 1: Robotics Math */}
      {(filter === "all" || filter === "math") && (
        <section aria-labelledby="robotics-math-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2
                id="robotics-math-heading"
                className="font-display text-lg font-semibold tracking-tight text-[#0F172A]"
              >
                Robotics Math
              </h2>
              <p className="text-sm text-[#475569]">
                Mathematical foundations for robotics
              </p>
            </div>
            <span className="hidden font-mono text-xs text-[#64748B] sm:inline">
              04 TRACKS • 115 MODULES
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {ROBOTICS_MATH_TRACKS.map((track, idx) => (
              <motion.button
                key={track.slug}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-5 text-left shadow-xs transition-all duration-150 hover:border-[#2563EB]/50 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer"
              >
                <div>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-1.5">
                      <StudyTrackIcon iconKey={track.iconKey} className="h-9 w-9" />
                    </div>
                    <DifficultyBadge difficulty={track.difficulty} />
                  </div>

                  <h3 className="font-display text-[15px] font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                    {track.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {track.subtitle}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-[#E2E5EC] pt-3">
                  <ProgressBar
                    value={track.completedCount}
                    max={track.problemCount}
                    showLabel
                  />
                  <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3" />
                      {track.estimatedHours}h
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#2563EB]">
                      Open track
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Specializations */}
      {(filter === "all" || filter === "specializations") && (
        <section aria-labelledby="specializations-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2
                id="specializations-heading"
                className="font-display text-lg font-semibold tracking-tight text-[#0F172A]"
              >
                Specializations
              </h2>
              <p className="text-sm text-[#475569]">
                Topic-focused study plans across Kinematics, SLAM, Control, and
                Embodied AI
              </p>
            </div>
            <span className="hidden font-mono text-xs text-[#64748B] sm:inline">
              05 TRACKS • 132 MODULES
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {SPECIALIZATION_TRACKS.map((track, idx) => (
              <motion.button
                key={track.slug}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-5 text-left shadow-xs transition-all duration-150 hover:border-[#2563EB]/50 hover:bg-[#F8FAFC] cursor-pointer"
              >
                <div>
                  <div className="mb-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-1.5">
                        <StudyTrackIcon iconKey={track.iconKey} className="h-8 w-8" />
                      </div>
                      <div>
                        <h3 className="font-display text-[15px] font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                          {track.title}
                        </h3>
                        <p className="font-mono text-[11px] text-[#64748B]">
                          {track.problemCount} modules • {track.estimatedHours}h
                        </p>
                      </div>
                    </div>
                    <DifficultyBadge difficulty={track.difficulty} />
                  </div>

                  <p className="text-xs leading-relaxed text-[#475569]">
                    {track.description}
                  </p>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {track.tags.map((tag) => (
                      <MonoTag key={tag}>{tag}</MonoTag>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-[#E2E5EC] pt-3">
                  <ProgressBar
                    value={track.completedCount}
                    max={track.problemCount}
                    showLabel
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* Section 3: Projects Grid */}
      {(filter === "all" || filter === "projects") && (
        <section aria-labelledby="projects-grid-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2
                id="projects-grid-heading"
                className="font-display text-lg font-semibold tracking-tight text-[#0F172A]"
              >
                Projects Grid
              </h2>
              <p className="text-sm text-[#475569]">
                End-to-end robotics engineering builds across control,
                perception, ROS 2, and RL
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              <span>View all projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {PROJECT_TRACKS.map((project, idx) => (
              <motion.div
                key={project.slug}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] shadow-xs transition-all duration-150 hover:border-[#2563EB]/50"
              >
                <div className="relative border-b border-[#E2E5EC] bg-[#F8FAFC] bg-grid-subtle px-4 py-3">
                  <div className="mb-1 flex items-center justify-between">
                    <StepCounter value={project.activeStep} />
                    <DifficultyBadge difficulty={project.difficulty} />
                  </div>
                  <ProjectIllustration iconKey={project.iconKey} className="h-24 w-full" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-[15px] font-semibold text-[#0F172A]">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      {project.subtitle}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <MonoTag key={tech}>{tech}</MonoTag>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E2E5EC] pt-3">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#64748B]">
                      <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span>{project.projectCount} modules</span>
                    </div>

                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setSelectedProject(project)}
                    >
                      {project.ctaLabel}
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Track Detail Drawer */}
      {selectedTrack && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#0F172A]/25 backdrop-blur-xs"
            onClick={() => setSelectedTrack(null)}
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E2E5EC] bg-[#FFFFFF] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E5EC] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-1">
                  <StudyTrackIcon iconKey={selectedTrack.iconKey} className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A]">
                    {selectedTrack.title}
                  </h3>
                  <p className="font-mono text-xs text-[#64748B]">
                    {selectedTrack.problemCount} modules • {selectedTrack.estimatedHours}h est.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrack(null)}
                aria-label="Close track details"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <DifficultyBadge difficulty={selectedTrack.difficulty} />
                  {selectedTrack.tags.map((tag) => (
                    <MonoTag key={tag}>{tag}</MonoTag>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#475569]">
                  {selectedTrack.description}
                </p>
                <ProgressBar
                  value={selectedTrack.completedCount}
                  max={selectedTrack.problemCount}
                  showLabel
                />
              </div>

              <div className="space-y-2.5">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  Module Preview
                </h4>
                <div className="divide-y divide-[#E2E5EC] overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#F8F9FB]">
                  {selectedTrack.sampleProblems.map((prob) => {
                    const done = !!completedIds[prob.id];
                    return (
                      <button
                        key={prob.id}
                        type="button"
                        onClick={() => toggleProblem(prob.id)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F1F5F9] cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                          )}
                          <span className="font-mono text-[11px] tabular-nums text-[#64748B]">
                            {prob.step}
                          </span>
                          <span className={`truncate text-sm ${done ? "text-[#64748B]" : "text-[#0F172A]"}`}>
                            {prob.title}
                          </span>
                        </div>
                        <DifficultyBadge difficulty={prob.difficulty} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E5EC] px-6 py-4">
              <Button variant="secondary" onClick={() => setSelectedTrack(null)}>
                Close
              </Button>
              <Link href="/lessons/so3-rodrigues-rotation">
                <Button variant="primary">
                  <Terminal className="h-4 w-4" />
                  Open Interactive Primer
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Project Detail Drawer */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#0F172A]/25 backdrop-blur-xs"
            onClick={() => setSelectedProject(null)}
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E2E5EC] bg-[#FFFFFF] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E5EC] px-6 py-4">
              <div className="flex items-center gap-3">
                <StepCounter value={selectedProject.activeStep} />
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              <div className="rounded-xl border border-[#E2E5EC] bg-[#F8FAFC] bg-grid-subtle p-4">
                <ProjectIllustration iconKey={selectedProject.iconKey} className="h-32 w-full" />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <DifficultyBadge difficulty={selectedProject.difficulty} />
                  {selectedProject.stack.map((tech) => (
                    <MonoTag key={tech}>{tech}</MonoTag>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#475569]">
                  {selectedProject.description}
                </p>
              </div>

              <div className="space-y-2.5">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  Engineering Deliverables
                </h4>
                <ul className="space-y-2">
                  {selectedProject.deliverables.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#0F172A]"
                    >
                      <span className="mt-0.5 font-mono text-xs font-semibold text-[#2563EB]">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E5EC] px-6 py-4">
              <Button variant="secondary" onClick={() => setSelectedProject(null)}>
                Close
              </Button>
              <Link href={`/projects/${selectedProject.slug}`}>
                <Button variant="primary">{selectedProject.ctaLabel}</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
