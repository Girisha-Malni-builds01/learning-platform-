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
      <div className="space-y-2 border-b border-[#E2E5EC] pb-6">
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          {eyebrow}
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-[#475569]">{description}</p>
      </div>

      <div className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-1.5 font-mono text-xs text-[#475569]">
              <Terminal className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Module ready • Light Blueprint Workbench</span>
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
