"use client";

import React, { useMemo } from "react";
import katex from "katex";

export function MathBlock({
  tex,
  label,
  className = "",
}: {
  tex: string;
  label?: string;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      return tex;
    }
  }, [tex]);

  return (
    <div
      className={`my-3 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] px-4 py-3.5 text-center shadow-xs ${className}`}
    >
      {label && (
        <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
          {label}
        </div>
      )}
      <div
        className="overflow-x-auto text-sm text-[#0F172A]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export function InlineMath({
  tex,
  className = "",
}: {
  tex: string;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: false,
        throwOnError: false,
      });
    } catch {
      return tex;
    }
  }, [tex]);

  return (
    <span
      className={`inline-block align-middle text-[#0F172A] ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
