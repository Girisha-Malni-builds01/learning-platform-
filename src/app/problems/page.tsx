import React from "react";
import Link from "next/link";
import { ArrowRight, Code2 } from "lucide-react";
import { CODING_PROBLEMS } from "@/data/problems";
import { DifficultyBadge, MonoTag } from "@/components/ui/DesignPrimitives";

export default function ProblemsPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-[#22272B] pb-6">
        <div className="font-mono text-xs uppercase tracking-wider text-[#10B981]">
          CODING &amp; DERIVATIONS
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F3F4F6] sm:text-3xl">
          Problems
        </h1>
        <p className="max-w-2xl text-sm text-[#9CA3AF]">
          Interactive NumPy and Eigen coding challenges with in-browser Pyodide
          execution and live robotics visualizations.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#22272B] bg-[#121517]">
        <div className="grid grid-cols-12 border-b border-[#22272B] bg-[#0B0D0E] px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[#6B7280]">
          <div className="col-span-6 sm:col-span-5">Problem</div>
          <div className="hidden sm:block sm:col-span-3">Track</div>
          <div className="col-span-3 sm:col-span-2">Difficulty</div>
          <div className="col-span-3 sm:col-span-2 text-right">Action</div>
        </div>

        <div className="divide-y divide-[#22272B]">
          {CODING_PROBLEMS.map((p) => (
            <Link
              key={p.slug}
              href={`/problems/${p.slug}`}
              className="group grid grid-cols-12 items-center px-5 py-4 transition-colors hover:bg-[#181C1F]"
            >
              <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0 pr-3">
                <Code2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#F3F4F6] group-hover:text-[#22C55E] transition-colors">
                    {p.title}
                  </div>
                  <div className="truncate font-mono text-[11px] text-[#6B7280]">
                    {p.functionName}()
                  </div>
                </div>
              </div>

              <div className="hidden sm:block sm:col-span-3">
                <MonoTag>{p.track}</MonoTag>
              </div>

              <div className="col-span-3 sm:col-span-2">
                <DifficultyBadge difficulty={p.difficulty} />
              </div>

              <div className="col-span-3 sm:col-span-2 flex justify-end">
                <span className="inline-flex items-center gap-1 font-mono text-xs text-[#9CA3AF] group-hover:text-[#10B981] transition-colors">
                  Solve
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
