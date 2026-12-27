"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Layers, Play } from "lucide-react";
import { Difficulty, PROJECT_TRACKS } from "@/data/study-plans";
import { ProjectIllustration } from "@/components/icons/RoboticsSvgIcons";
import {
  Button,
  DifficultyBadge,
  MonoTag,
  ProgressBar,
  StepCounter,
} from "@/components/ui/DesignPrimitives";

export function ProjectsDashboard() {
  const [difficultyFilter, setDifficultyFilter] = useState<"All" | Difficulty>("All");

  const filtered = useMemo(() => {
    if (difficultyFilter === "All") return PROJECT_TRACKS;
    return PROJECT_TRACKS.filter((p) => p.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#E2E5EC] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#2563EB]">
            <span>WORKBENCH</span>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#475569]">GUIDED PROJECTS</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Robotics Projects
          </h1>
          <p className="max-w-2xl text-sm text-[#475569]">
            Build production-grade controllers, SLAM pipelines, and RL
            locomotion policies in browser-connected ROS 2 &amp; Gazebo
            workspaces.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Easy", "Medium", "Hard"] as const).map((lvl) => {
            const active = difficultyFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficultyFilter(lvl)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                  active
                    ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#2563EB]"
                    : "border-[#E2E5EC] bg-[#FFFFFF] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((project, idx) => (
          <motion.div
            key={project.slug}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] shadow-xs transition-all duration-150 hover:border-[#2563EB]/50"
          >
            <div className="relative border-b border-[#E2E5EC] bg-[#F8FAFC] bg-grid-subtle px-4 py-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <StepCounter value={project.activeStep} />
                <DifficultyBadge difficulty={project.difficulty} />
              </div>
              <ProjectIllustration iconKey={project.iconKey} className="h-28 w-full" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div className="space-y-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#0F172A]">
                    {project.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {project.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <MonoTag key={tech}>{tech}</MonoTag>
                  ))}
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#64748B]">
                    <span>Track progress</span>
                    <span className="tabular-nums text-[#0F172A]">
                      {project.progressPercent}%
                    </span>
                  </div>
                  <ProgressBar value={project.progressPercent} max={100} />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E2E5EC] pt-4">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#64748B]">
                  <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                  {project.projectCount} modules
                </span>

                <Link href={`/projects/${project.slug}`}>
                  <Button size="sm" variant="primary">
                    <Play className="h-3.5 w-3.5" />
                    {project.ctaLabel}
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
