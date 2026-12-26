import React from "react";
import Link from "next/link";
import { ArrowLeft, Terminal } from "lucide-react";
import { Button, MonoTag } from "@/components/ui/DesignPrimitives";

interface SectionPlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  tags: string[];
  ctaLabel?: string;
}

export function SectionPlaceholder({
  eyebrow,
  title,
  description,
  tags,
  ctaLabel = "Back to Study Plans",
}: SectionPlaceholderProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-[#22272B] pb-6">
        <div className="font-mono text-xs uppercase tracking-wider text-[#10B981]">
          {eyebrow}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F3F4F6] sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-[#9CA3AF]">{description}</p>
      </div>

      <div className="rounded-xl border border-[#22272B] bg-[#121517] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3 py-1.5 font-mono text-xs text-[#9CA3AF]">
              <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
              <span>Module scaffolded • Ready for curriculum content</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <MonoTag key={tag}>{tag}</MonoTag>
              ))}
            </div>
          </div>

          <Link href="/study-plans">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              {ctaLabel}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
