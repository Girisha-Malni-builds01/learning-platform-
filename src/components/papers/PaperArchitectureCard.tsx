"use client";

import React from "react";
import { ArchRole, ResearchPaper } from "@/data/papers";

const ROLE_STYLES: Record<
  ArchRole,
  { border: string; bg: string; dot: string; text: string }
> = {
  Vision: {
    border: "border-[#38BDF8]/40",
    bg: "bg-[#38BDF8]/10",
    dot: "bg-[#38BDF8]",
    text: "text-[#38BDF8]",
  },
  Conditioning: {
    border: "border-[#F59E0B]/40",
    bg: "bg-[#F59E0B]/10",
    dot: "bg-[#F59E0B]",
    text: "text-[#F59E0B]",
  },
  "U-Net": {
    border: "border-[#A78BFA]/40",
    bg: "bg-[#A78BFA]/10",
    dot: "bg-[#A78BFA]",
    text: "text-[#A78BFA]",
  },
  Scheduler: {
    border: "border-[#EF4444]/40",
    bg: "bg-[#EF4444]/10",
    dot: "bg-[#EF4444]",
    text: "text-[#EF4444]",
  },
  "Action Output": {
    border: "border-[#10B981]/45",
    bg: "bg-[#10B981]/10",
    dot: "bg-[#10B981]",
    text: "text-[#22C55E]",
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
  // Reverse so data flows bottom-to-top visually:
  // Top: Action Horizon Sequence, Bottom: RGB Image + Proprioception
  const topToBottomBlocks = [...paper.archBlocks].reverse();

  return (
    <div className="rounded-xl border border-[#22272B] bg-[#121517] p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-[#22272B] pb-3">
        <div>
          <h2 className="text-xs font-semibold text-[#F3F4F6]">
            {paper.shortTitle} — Architecture
          </h2>
          <p className="font-mono text-[10px] text-[#6B7280]">
            Data flow bottom-to-top • Hover block to highlight step
          </p>
        </div>
      </div>

      {/* Bottom-to-Top SVG/Interactive Block Diagram */}
      <div className="rounded-lg border border-[#22272B] bg-[#0B0D0E] bg-grid-subtle p-3.5">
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
                      ? `${style.border} ${style.bg} shadow-[0_0_18px_-6px_rgba(16,185,129,0.45)]`
                      : "border-[#22272B] bg-[#121517] hover:border-[#2E353B] hover:bg-[#181C1F]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`}
                      />
                      <span className="truncate text-xs font-semibold text-[#F3F4F6]">
                        {block.label}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[#9CA3AF]">
                      {block.linkedSteps.map((s) => `S${s}`).join(", ")}
                    </span>
                  </div>
                  <div className="mt-0.5 pl-4 font-mono text-[10px] text-[#6B7280]">
                    {block.sublabel}
                  </div>
                </button>

                {/* Upward SVG Flow Arrow */}
                {idx < topToBottomBlocks.length - 1 && (
                  <svg
                    viewBox="0 0 24 20"
                    className="h-5 w-6 text-[#2E353B]"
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

      {/* Color-Coded Legend Pills */}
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
