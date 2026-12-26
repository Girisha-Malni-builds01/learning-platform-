"use client";

import React, { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export function KatexBlock({
  tex,
  label,
}: {
  tex: string;
  label?: string;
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
    <div className="my-3 rounded-xl border border-[#22272B] bg-[#121517] px-4 py-3.5 text-center">
      {label && (
        <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#6B7280]">
          {label}
        </div>
      )}
      <div
        className="overflow-x-auto text-sm text-[#F3F4F6]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
