"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, FileCode2 } from "lucide-react";
import {
  PAPER_CATEGORIES,
  RESEARCH_PAPERS,
  ResearchPaper,
} from "@/data/papers";
import { loadProgress } from "@/lib/progress";
import { Button, DifficultyBadge } from "@/components/ui/DesignPrimitives";
import { PaperArchitectureCard } from "./PaperArchitectureCard";

function PaperThumbnailBadge() {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#0B0D0E]">
      <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="5" stroke="#22272B" strokeWidth="1.25" />
        <path
          d="M9 21C12 13 15 11 18 15C20 18 22 14 23 11"
          stroke="#10B981"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="23" cy="11" r="2" fill="#22C55E" />
      </svg>
    </div>
  );
}

export function ResearchPaperHub({ paper }: { paper: ResearchPaper }) {
  const [highlightedSteps, setHighlightedSteps] = useState<number[]>([]);
  const [solvedSteps, setSolvedSteps] = useState<number[]>([]);

  useEffect(() => {
    const progress = loadProgress();
    const fromStore = progress.paperSteps[paper.slug] ?? [];
    if (fromStore.length > 0) {
      setSolvedSteps(fromStore);
      return;
    }
    try {
      const raw = window.localStorage.getItem(
        `iyaara.paper.completed.${paper.slug}`
      );
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSolvedSteps(parsed);
      }
    } catch {
      // ignore
    }
  }, [paper.slug]);

  const assembleStep = paper.steps[paper.steps.length - 1];

  return (
    <div className="space-y-6">
      {/* Top Eyebrow */}
      <div className="flex items-center justify-between border-b border-[#22272B] pb-4">
        <div className="space-y-1">
          <div className="font-mono text-xs uppercase tracking-wider text-[#10B981]">
            IMPLEMENT PAPERS FROM SCRATCH
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-[#F3F4F6] sm:text-2xl">
            Research Papers Reconstruction
          </h1>
        </div>
      </div>

      {/* 3-Column Hub */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 1. Left Paper Catalog Sidebar */}
        <aside className="space-y-5 rounded-xl border border-[#22272B] bg-[#121517] p-4 xl:col-span-3 xl:self-start">
          {PAPER_CATEGORIES.map((category) => {
            const items = RESEARCH_PAPERS.filter(
              (p) => p.category === category
            );
            return (
              <div key={category} className="space-y-1.5">
                <div className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  {category}
                </div>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const active = item.slug === paper.slug;
                    return (
                      <Link
                        key={item.slug}
                        href={`/papers/${item.slug}`}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "bg-[#181C1F] text-[#F3F4F6] shadow-[inset_0_0_0_1px_#22272B]"
                            : "text-[#9CA3AF] hover:bg-[#181C1F]/60 hover:text-[#F3F4F6]"
                        }`}
                      >
                        <span className="truncate">{item.shortTitle}</span>
                        {active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* 2. Center Column — Paper Header & Component Steps */}
        <div className="space-y-4 xl:col-span-5">
          {/* Paper Banner Card */}
          <div className="rounded-xl border border-[#22272B] bg-[#121517] p-5 space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <PaperThumbnailBadge />
                <div className="space-y-1">
                  <div className="font-mono text-[11px] text-[#10B981]">
                    {paper.categoryLabel} • {paper.year}
                  </div>
                  <h2 className="text-base font-semibold leading-snug text-[#F3F4F6]">
                    {paper.fullTitle}
                  </h2>
                  <p className="font-mono text-[11px] text-[#9CA3AF]">
                    {paper.authors} • {paper.steps.length} steps •{" "}
                    {solvedSteps.length} solved
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#22272B] pt-3.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6B7280]">
                <FileCode2 className="h-3.5 w-3.5 text-[#10B981]" />
                {paper.venue}
              </span>
              <Link
                href={`/problems/${assembleStep.problemSlug}?paper=${paper.slug}&step=${assembleStep.stepNumber}`}
              >
                <Button size="sm" variant="primary">
                  <span>Assemble and train</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Numbered Step List */}
          <div className="space-y-2">
            {paper.steps.map((step) => {
              const isHighlighted = highlightedSteps.includes(step.stepNumber);
              const isSolved = solvedSteps.includes(step.stepNumber);

              return (
                <Link
                  key={step.stepNumber}
                  href={`/problems/${step.problemSlug}?paper=${paper.slug}&step=${step.stepNumber}`}
                  onMouseEnter={() => setHighlightedSteps([step.stepNumber])}
                  onMouseLeave={() => setHighlightedSteps([])}
                  className={`group flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all duration-150 ${
                    isHighlighted
                      ? "border-[#10B981]/60 bg-[#181C1F] shadow-[0_0_20px_-8px_rgba(16,185,129,0.5)]"
                      : "border-[#22272B] bg-[#121517] hover:border-[#2E353B] hover:bg-[#181C1F]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                        isSolved
                          ? "border-[#10B981] bg-[#10B981] text-[#052e1e]"
                          : isHighlighted
                            ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#22C55E]"
                            : "border-[#22272B] bg-[#0B0D0E] text-[#9CA3AF]"
                      }`}
                    >
                      {isSolved ? (
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      ) : (
                        step.stepNumber
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[#F3F4F6] group-hover:text-[#22C55E] transition-colors">
                        {step.title}
                      </div>
                      <div className="truncate text-xs text-[#9CA3AF]">
                        {step.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <DifficultyBadge difficulty={step.difficulty} />
                    <ArrowRight className="h-3.5 w-3.5 text-[#6B7280] transition-transform group-hover:translate-x-0.5 group-hover:text-[#10B981]" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 3. Right Column — Interactive Architecture Schematic Card */}
        <div className="xl:col-span-4 xl:self-start">
          <PaperArchitectureCard
            paper={paper}
            highlightedSteps={highlightedSteps}
            onHighlightSteps={setHighlightedSteps}
          />
        </div>
      </div>
    </div>
  );
}
