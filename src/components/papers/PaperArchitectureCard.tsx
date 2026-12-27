"use client";

import React from "react";
import { ArchRole, ResearchPaper } from "@/data/papers";

const ROLE_STYLES: Record<
  ArchRole,
  { border: string; bg: string; dot: string; text: string }
> = {
  Vision: {
    border: "border-[#BFDBFE]",
    bg: "bg-[#EFF6FF]",
    dot: "bg-[#2563EB]",
    text: "text-[#2563EB]",
  },
  Conditioning: {
    border: "border-[#FDE68A]",
    bg: "bg-[#FEF3C7]",
    dot: "bg-[#D97706]",
    text: "text-[#B45309]",
  },
  "U-Net": {
    border: "border-[#DDD6FE]",
    bg: "bg-[#F5F3FF]",
    dot: "bg-[#5B21B6]",
    text: "text-[#5B21B6]",
  },
  Scheduler: {
    border: "border-[#FECACA]",
    bg: "bg-[#FEF2F2]",
    dot: "bg-[#DC2626]",
    text: "text-[#DC2626]",
  },
  "Action Output": {
    border: "border-[#A7F3D0]",
    bg: "bg-[#ECFDF5]",
    dot: "bg-[#059669]",
    text: "text-[#059669]",
  },
};

const LEGEND_ROLES: ArchRole[] = [
  "Vision",
  "Conditioning",
  "U-Net",
  "Scheduler",
  "Action Output",
];

interface PaperArchitectureCardProps {
  paper: ResearchPaper;
  highlightedSteps: number[];
  onHighlightSteps: (steps: number[]) => void;
}

export function PaperArchitectureCard({
  paper,
  highlightedSteps,
  onHighlightSteps,
}: PaperArchitectureCardProps) {
  const topToBottomBlocks = [...paper.archBlocks].reverse();

  return (
    <div className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E5EC] pb-3">
        <div>
          <h2 className="font-display text-xs font-semibold text-[#0F172A]">
            {paper.shortTitle} — Architecture
          </h2>
          <p className="font-mono text-[10px] text-[#64748B]">
            Data flow bottom-to-top • Hover block to highlight step
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[#E2E5EC] bg-[#F8FAFC] bg-grid-subtle p-3.5">
        <div className="flex flex-col items-center">
          {topToBottomBlocks.map((block, idx) => {
            const style = ROLE_STYLES[block.role];
            const isActive = block.linkedSteps.some((s) =>
              highlightedSteps.includes(s)
            );

            return (
              <React.Fragment key={block.id}>
                <button
                  type="button"
                  onMouseEnter={() => onHighlightSteps(block.linkedSteps)}
                  onMouseLeave={() => onHighlightSteps([])}
                  onClick={() => onHighlightSteps(block.linkedSteps)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition-all duration-150 cursor-pointer ${
                    isActive
                      ? `${style.border} ${style.bg} shadow-xs`
                      : "border-[#E2E5EC] bg-[#FFFFFF] hover:border-[#2563EB]/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
                      <span className="truncate text-xs font-semibold text-[#0F172A]">
                        {block.label}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] font-medium text-[#475569]">
                      {block.linkedSteps.map((s) => `S${s}`).join(", ")}
                    </span>
                  </div>
                  <div className="mt-0.5 pl-4 font-mono text-[10px] text-[#64748B]">
                    {block.sublabel}
                  </div>
                </button>

                {idx < topToBottomBlocks.length - 1 && (
                  <svg
                    viewBox="0 0 24 20"
                    className="h-5 w-6 text-[#94A3B8]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 18V3M12 3L8 7M12 3L16 7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {LEGEND_ROLES.map((role) => {
          const style = ROLE_STYLES[role];
          return (
            <span
              key={role}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] ${style.border} ${style.bg} ${style.text}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
              {role}
            </span>
          );
        })}
      </div>
    </div>
  );
}
