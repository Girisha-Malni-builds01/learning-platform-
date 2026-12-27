import React from "react";
import { Difficulty } from "@/data/study-plans";

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const styles: Record<Difficulty, string> = {
    Easy: "bg-[#059669]/10 text-[#059669] border-[#059669]/25",
    Medium: "bg-[#D97706]/10 text-[#B45309] border-[#D97706]/25",
    Hard: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25",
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
    <span className="inline-flex items-center rounded border border-[#E2E5EC] bg-[#F8F9FB] px-2 py-0.5 font-mono text-[11px] text-[#475569]">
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
      className={`inline-flex items-center rounded border border-[#E2E5EC] bg-[#F8F9FB] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#0F172A] ${className}`}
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
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2E5EC]">
        <div
          className="h-full rounded-full bg-[#059669] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="font-mono text-[11px] tabular-nums text-[#475569]">
          {value}/{max}
        </span>
      )}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "emerald";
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
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F0] disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const variants = {
    primary:
      "bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] shadow-xs",
    emerald:
      "bg-[#059669] text-white font-semibold hover:bg-[#047857] shadow-xs",
    secondary:
      "bg-[#FFFFFF] text-[#0F172A] border border-[#E2E5EC] hover:bg-[#F8F9FB] hover:border-[#CBD5E1] shadow-xs",
    ghost: "text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]",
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
