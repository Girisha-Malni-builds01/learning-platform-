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
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]">
      <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="5" stroke="#CBD5E1" strokeWidth="1.25" />
        <path
          d="M9 21C12 13 15 11 18 15C20 18 22 14 23 11"
          stroke="#2563EB"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="23" cy="11" r="2" fill="#059669" />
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
      <div className="flex items-center justify-between border-b border-[#E2E5EC] pb-4">
        <div className="space-y-1">
          <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            IMPLEMENT PAPERS FROM SCRATCH
          </div>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            Research Papers Reconstruction
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <aside className="space-y-5 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs xl:col-span-3 xl:self-start">
          {PAPER_CATEGORIES.map((category) => {
            const items = RESEARCH_PAPERS.filter(
              (p) => p.category === category
            );
            return (
              <div key={category} className="space-y-1.5">
                <div className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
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
                            ? "bg-[#EFF6FF] text-[#2563EB] shadow-[inset_0_0_0_1px_#BFDBFE]"
                            : "text-[#475569] hover:bg-[#F8F9FB] hover:text-[#0F172A]"
                        }`}
                      >
                        <span className="truncate">{item.shortTitle}</span>
                        {active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        <div className="space-y-4 xl:col-span-5">
          <div className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-5 shadow-xs space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <PaperThumbnailBadge />
                <div className="space-y-1">
                  <div className="font-mono text-[11px] font-semibold text-[#2563EB]">
                    {paper.categoryLabel} • {paper.year}
                  </div>
                  <h2 className="font-display text-base font-semibold leading-snug text-[#0F172A]">
                    {paper.fullTitle}
                  </h2>
                  <p className="font-mono text-[11px] text-[#475569]">
                    {paper.authors} • {paper.steps.length} steps •{" "}
                    {solvedSteps.length} solved
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E5EC] pt-3.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#64748B]">
                <FileCode2 className="h-3.5 w-3.5 text-[#2563EB]" />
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
                  className={`group flex items-center justify-between gap-3 rounded-xl border p-3.5 shadow-xs transition-all duration-150 ${
                    isHighlighted
                      ? "border-[#2563EB] bg-[#EFF6FF]"
                      : "border-[#E2E5EC] bg-[#FFFFFF] hover:border-[#2563EB]/50 hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                        isSolved
                          ? "border-[#059669] bg-[#059669] text-white"
                          : isHighlighted
                            ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]"
                            : "border-[#E2E5EC] bg-[#F8F9FB] text-[#475569]"
                      }`}
                    >
                      {isSolved ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : step.stepNumber}
                    </div>

                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                        {step.title}
                      </div>
                      <div className="truncate text-xs text-[#475569]">
                        {step.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <DifficultyBadge difficulty={step.difficulty} />
                    <ArrowRight className="h-3.5 w-3.5 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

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
