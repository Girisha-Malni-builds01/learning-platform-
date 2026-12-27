"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  Terminal,
} from "lucide-react";
import { GuidedProject } from "@/data/guided-projects";
import { loadProgress } from "@/lib/progress";
import {
  Button,
  DifficultyBadge,
  MonoTag,
  ProgressBar,
} from "@/components/ui/DesignPrimitives";
import { AmclPreviewWidget } from "./AmclPreviewWidget";

export function GuidedProjectView({ project }: { project: GuidedProject }) {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    const progress = loadProgress();
    const fromStore = progress.projectSteps[project.slug] ?? [];
    if (fromStore.length > 0) {
      setCompletedSteps(fromStore);
      return;
    }
    try {
      const raw = window.localStorage.getItem(
        `iyaara.project.completed.${project.slug}`
      );
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCompletedSteps(parsed);
      }
    } catch {
      // ignore
    }
  }, [project.slug]);

  const doneCount = completedSteps.length;
  const totalCount = project.steps.length;
  const nextStep =
    project.steps.find((s) => !completedSteps.includes(s.number)) ??
    project.steps[0];

  return (
    <div className="space-y-8">
      {/* 1. Header & Progress Bar */}
      <div className="space-y-4 border-b border-[#22272B] pb-6">
        <div className="flex items-center gap-1.5 font-mono text-xs text-[#9CA3AF]">
          <Link href="/projects" className="hover:text-[#F3F4F6] transition-colors">
            Projects
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#6B7280]" />
          <span className="text-[#10B981]">{project.slug}</span>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={project.difficulty} />
              {project.stack.map((tech) => (
                <MonoTag key={tech}>{tech}</MonoTag>
              ))}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F4F6] sm:text-3xl">
              {project.title}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-[#9CA3AF]">
              {project.subtitle}
            </p>
          </div>

          <div className="w-full shrink-0 rounded-xl border border-[#22272B] bg-[#121517] p-3.5 lg:w-72">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#9CA3AF]">Project Progress</span>
              <span className="font-mono font-semibold tabular-nums text-[#F3F4F6]">
                {doneCount} of {totalCount} done
              </span>
            </div>
            <ProgressBar value={doneCount} max={totalCount} />
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* 2. Left Column — Sequential Module Checklist */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between pb-1">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Sequential Modules
            </h2>
            <span className="font-mono text-[11px] text-[#6B7280]">
              Click any step to open IDE
            </span>
          </div>

          <div className="space-y-2.5">
            {project.steps.map((step) => {
              const isDone = completedSteps.includes(step.number);
              const href = step.lessonSlug
                ? `/lessons/${step.lessonSlug}`
                : `/problems/${step.problemSlug}?project=${project.slug}&step=${step.number}`;

              return (
                <Link
                  key={step.number}
                  href={href}
                  className={`group flex items-center justify-between gap-4 rounded-xl border p-4 transition-all duration-150 ${
                    isDone
                      ? "border-[#10B981]/30 bg-[#121517] hover:bg-[#181C1F]"
                      : "border-[#22272B] bg-[#121517] hover:border-[#2E353B] hover:bg-[#181C1F]"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Numbered Badge (Emerald Green when passed) */}
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors ${
                        isDone
                          ? "border-[#10B981] bg-[#10B981] text-[#052e1e]"
                          : "border-[#22272B] bg-[#0B0D0E] text-[#9CA3AF] group-hover:border-[#2E353B] group-hover:text-[#F3F4F6]"
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4 stroke-[2.5]" /> : step.number}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[#F3F4F6] group-hover:text-[#22C55E] transition-colors">
                          {step.title}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[#9CA3AF]">
                        {step.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden items-center gap-1 font-mono text-[11px] text-[#6B7280] sm:inline-flex">
                      <Clock className="h-3 w-3" />
                      {step.estimatedMinutes}m
                    </span>
                    <DifficultyBadge difficulty={step.difficulty} />
                    <ArrowRight className="h-4 w-4 text-[#6B7280] transition-transform group-hover:translate-x-0.5 group-hover:text-[#10B981]" />
                  </div>
                </Link>
              );
            })}

            {/* Final Capstone Assembly Card */}
            <Link
              href={`/problems/amcl-full-loop?project=${project.slug}&step=07`}
              className="group flex items-center justify-between gap-4 rounded-xl border border-[#10B981]/30 bg-[#121517] bg-grid-subtle p-4 transition-all duration-150 hover:border-[#10B981]/60 hover:bg-[#181C1F]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]">
                  <Terminal className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#F3F4F6] group-hover:text-[#22C55E] transition-colors">
                      Capstone Assembly
                    </span>
                    <span className="rounded border border-[#10B981]/30 bg-[#10B981]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#10B981]">
                      FINAL NODE
                    </span>
                  </div>
                  <p className="truncate text-xs text-[#9CA3AF]">
                    Integrate odometry, likelihood field, and KLD resampling into an end-to-end ROS 2 localization node
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#10B981] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* 3. Right Column — Live Interactive Preview & Pipeline Card */}
        <div className="space-y-4 lg:col-span-5">
          <AmclPreviewWidget />

          {/* Middle Pipeline Flow Diagram */}
          <div className="rounded-xl border border-[#22272B] bg-[#121517] p-4 space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Localization Pipeline
            </div>

            <div className="space-y-2">
              {project.pipelineNodes.map((node, idx) => (
                <React.Fragment key={node}>
                  <div className="flex items-center justify-between rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] text-[#10B981]">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-xs text-[#F3F4F6]">
                        {node}
                      </span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-[#10B981]/60" />
                  </div>
                  {idx < project.pipelineNodes.length - 1 && (
                    <div className="flex justify-center">
                      <div className="h-3 w-px bg-[#2E353B]" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Bottom Full-Width Emerald CTA Button */}
          <Link
            href={
              nextStep.lessonSlug
                ? `/lessons/${nextStep.lessonSlug}`
                : `/problems/${nextStep.problemSlug}?project=${project.slug}&step=${nextStep.number}`
            }
            className="block"
          >
            <Button variant="primary" className="h-11 w-full text-sm">
              <span>
                {doneCount > 0 ? `Continue Step ${nextStep.number}` : "Start project"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
