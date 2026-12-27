"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
      <div className="space-y-4 border-b border-[#E2E5EC] pb-6">
        <div className="flex items-center gap-1.5 font-mono text-xs text-[#64748B]">
          <Link href="/projects" className="hover:text-[#0F172A] transition-colors">
            Projects
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
          <span className="font-semibold text-[#2563EB]">{project.slug}</span>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={project.difficulty} />
              {project.stack.map((tech) => (
                <MonoTag key={tech}>{tech}</MonoTag>
              ))}
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {project.title}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-[#475569]">
              {project.subtitle}
            </p>
          </div>

          <div className="w-full shrink-0 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-3.5 shadow-xs lg:w-72">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#475569]">Project Progress</span>
              <span className="font-mono font-semibold tabular-nums text-[#0F172A]">
                {doneCount} of {totalCount} done
              </span>
            </div>
            <ProgressBar value={doneCount} max={totalCount} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between pb-1">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Sequential Modules
            </h2>
            <span className="font-mono text-[11px] text-[#64748B]">
              Click any step to open workspace
            </span>
          </div>

          <div className="space-y-2.5">
            {project.steps.map((step, idx) => {
              const isDone = completedSteps.includes(step.number);
              const href = step.lessonSlug
                ? `/projects/${project.slug}/step/${step.lessonSlug}`
                : `/problems/${step.problemSlug}?project=${project.slug}&step=${step.number}`;

              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                >
                  <Link
                    href={href}
                    className={`group flex items-center justify-between gap-4 rounded-xl border p-4 shadow-xs transition-all duration-150 ${
                      isDone
                        ? "border-[#A7F3D0] bg-[#ECFDF5]/60 hover:bg-[#ECFDF5]"
                        : "border-[#E2E5EC] bg-[#FFFFFF] hover:border-[#2563EB]/50 hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors ${
                          isDone
                            ? "border-[#059669] bg-[#059669] text-white"
                            : "border-[#E2E5EC] bg-[#F8F9FB] text-[#475569] group-hover:border-[#2563EB] group-hover:text-[#2563EB]"
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4 stroke-[2.5]" /> : step.number}
                      </div>

                      <div className="min-w-0">
                        <div className="truncate font-display text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                          {step.title}
                        </div>
                        <p className="truncate text-xs text-[#475569]">
                          {step.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden items-center gap-1 font-mono text-[11px] text-[#64748B] sm:inline-flex">
                        <Clock className="h-3 w-3" />
                        {step.estimatedMinutes}m
                      </span>
                      <DifficultyBadge difficulty={step.difficulty} />
                      <ArrowRight className="h-4 w-4 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}

            <Link
              href={`/problems/amcl-full-loop?project=${project.slug}&step=07`}
              className="group flex items-center justify-between gap-4 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 shadow-xs transition-all duration-150 hover:border-[#2563EB]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#FFFFFF] text-[#2563EB]">
                  <Terminal className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                      Capstone Assembly
                    </span>
                    <span className="rounded border border-[#BFDBFE] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#2563EB]">
                      FINAL NODE
                    </span>
                  </div>
                  <p className="truncate text-xs text-[#475569]">
                    Integrate all modules into an end-to-end ROS 2 localization &amp; control node
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#2563EB] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <AmclPreviewWidget />

          <div className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Execution Pipeline
            </div>

            <div className="space-y-2">
              {project.pipelineNodes.map((node, idx) => (
                <React.Fragment key={node}>
                  <div className="flex items-center justify-between rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] font-semibold text-[#2563EB]">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-xs text-[#0F172A]">
                        {node}
                      </span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-[#059669]" />
                  </div>
                  {idx < project.pipelineNodes.length - 1 && (
                    <div className="flex justify-center">
                      <div className="h-3 w-px bg-[#CBD5E1]" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <Link
            href={
              nextStep.lessonSlug
                ? `/projects/${project.slug}/step/${nextStep.lessonSlug}`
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
