"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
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
  const [difficultyFilter, setDifficultyFilter] = useState<
    "All" | Difficulty
  >("All");

  const filtered = useMemo(() => {
    if (difficultyFilter === "All") return PROJECT_TRACKS;
    return PROJECT_TRACKS.filter((p) => p.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#22272B] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs text-[#10B981]">
            <span>WORKBENCH</span>
            <span className="text-[#2E353B]">/</span>
            <span className="text-[#9CA3AF]">HANDS-ON PROJECTS</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F4F6] sm:text-3xl">
            Robotics Projects
          </h1>
          <p className="max-w-2xl text-sm text-[#9CA3AF]">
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
                    ? "border-[#10B981]/40 bg-[#10B981]/10 text-[#22C55E]"
                    : "border-[#22272B] bg-[#121517] text-[#9CA3AF] hover:border-[#2E353B] hover:bg-[#181C1F] hover:text-[#F3F4F6]"
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((project) => (
            <div
              key={project.slug}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#22272B] bg-[#121517] transition-all duration-150 hover:border-[#2E353B] hover:bg-[#181C1F]"
            >
              <div className="relative border-b border-[#22272B] bg-[#0B0D0E] bg-grid-subtle px-4 py-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <StepCounter value={project.activeStep} />
                  <DifficultyBadge difficulty={project.difficulty} />
                </div>
                <ProjectIllustration
                  iconKey={project.iconKey}
                  className="h-28 w-full"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#F3F4F6]">
                      {project.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                      {project.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <MonoTag key={tech}>{tech}</MonoTag>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#6B7280]">
                      <span>Track progress</span>
                      <span className="tabular-nums text-[#9CA3AF]">
                        {project.progressPercent}%
                      </span>
                    </div>
                    <ProgressBar value={project.progressPercent} max={100} />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#22272B]/80 pt-4">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6B7280]">
                    <Layers className="h-3.5 w-3.5 text-[#10B981]" />
                    {project.projectCount} projects
                  </span>

                  <Link href={`/projects/${project.slug}`}>
                    <Button size="sm" variant="primary">
                      <Play className="h-3.5 w-3.5" />
                      {project.ctaLabel}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
        ))}
      </div>
    </div>
  );
}
