import React from "react";
import { Difficulty } from "@/data/study-plans";

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const styles: Record<Difficulty, string> = {
    Easy: "bg-[#10B981]/10 text-[#10B981] border-[#10B981]/25",
    Medium: "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/25",
    Hard: "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/25",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium tracking-tight ${styles[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}

export function MonoTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded border border-[#22272B] bg-[#0B0D0E] px-2 py-0.5 font-mono text-[11px] text-[#9CA3AF]">
      {children}
    </span>
  );
}

export function StepCounter({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded border border-[#22272B] bg-[#0B0D0E] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#F3F4F6] ${className}`}
    >
      {value}
    </span>
  );
}

export function ProgressBar({
  value,
  max,
  showLabel = false,
  className = "",
}: {
  value: number;
  max: number;
  showLabel?: boolean;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#22272B]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#22C55E] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="font-mono text-[11px] tabular-nums text-[#9CA3AF]">
          {value}/{max}
        </span>
      )}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D0E] disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const variants = {
    primary:
      "bg-[#10B981] text-[#052e1e] font-semibold hover:bg-[#22C55E] shadow-[0_0_20px_-6px_rgba(16,185,129,0.5)]",
    secondary:
      "bg-[#121517] text-[#F3F4F6] border border-[#22272B] hover:bg-[#181C1F] hover:border-[#2E353B]",
    ghost: "text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#181C1F]",
  };

  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-9 px-4 text-sm",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
