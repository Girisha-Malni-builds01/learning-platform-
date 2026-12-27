"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Cpu } from "lucide-react";
import { ArchitectureBuilderSpec } from "@/types/curriculum";

export function ArchitectureBuilder({
  spec,
}: {
  spec: ArchitectureBuilderSpec;
}) {
  const [rates, setRates] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const st of spec.stages) init[st.id] = st.defaultRateHz;
    return init;
  });

  const [wired, setWired] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const st of spec.stages) init[st.id] = true;
    return init;
  });

  const validation = useMemo(() => {
    const allWired = spec.stages.every((s) => wired[s.id]);
    const totalLatency = spec.stages.reduce(
      (sum, s) => sum + (wired[s.id] ? s.computeMs : 0),
      0
    );
    const ctrlRate = rates["controller"] ?? 0;
    const estRate = rates["estimator"] ?? 0;
    const sensorRate = rates["sensors"] ?? 0;

    const issues: string[] = [];
    if (!allWired) issues.push("All 5 autonomy stages must be wired in sequence.");
    if (totalLatency > spec.maxLatencyMs) {
      issues.push(
        `Pipeline latency (${totalLatency.toFixed(1)} ms) exceeds ${spec.maxLatencyMs} ms budget.`
      );
    }
    if (ctrlRate < spec.minControlRateHz) {
      issues.push(
        `Controller rate (${ctrlRate} Hz) is below minimum ${spec.minControlRateHz} Hz.`
      );
    }
    if (estRate > sensorRate) {
      issues.push(
        `Observability warning: Estimator (${estRate} Hz) exceeds raw Sensor rate (${sensorRate} Hz).`
      );
    }

    return {
      totalLatency: Number(totalLatency.toFixed(1)),
      issues,
      valid: issues.length === 0,
    };
  }, [rates, wired, spec]);

  return (
    <div className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5EC] pb-2.5">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D97706]">
            MODALITY 04 // SYSTEM ARCHITECTURE CANVAS
          </span>
          <h3 className="font-display text-sm font-semibold text-[#0F172A]">
            {spec.title}
          </h3>
          <p className="mt-0.5 text-xs text-[#475569]">{spec.prompt}</p>
        </div>
        <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-1.5 font-mono text-xs text-[#475569]">
          Latency:{" "}
          <span
            className={
              validation.totalLatency <= spec.maxLatencyMs
                ? "font-semibold text-[#059669]"
                : "font-semibold text-[#DC2626]"
            }
          >
            {validation.totalLatency} ms
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        {spec.stages.map((st, idx) => (
          <React.Fragment key={st.id}>
            <div
              className={`flex-1 rounded-lg border p-3 transition-colors ${
                wired[st.id]
                  ? "border-[#E2E5EC] bg-[#F8F9FB]"
                  : "border-[#DC2626]/40 bg-[#FEF2F2] opacity-65"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setWired((prev) => ({ ...prev, [st.id]: !prev[st.id] }))
                  }
                  className="flex items-center gap-1.5 text-left cursor-pointer"
                >
                  <Cpu className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {st.label}
                  </span>
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <select
                  value={rates[st.id]}
                  onChange={(e) =>
                    setRates((prev) => ({
                      ...prev,
                      [st.id]: Number(e.target.value),
                    }))
                  }
                  aria-label={`${st.label} update rate`}
                  className="rounded border border-[#E2E5EC] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-medium text-[#2563EB] focus:outline-none cursor-pointer"
                >
                  {st.allowedRatesHz.map((hz) => (
                    <option key={hz} value={hz}>
                      {hz} Hz
                    </option>
                  ))}
                </select>
                <span className="font-mono text-[10px] text-[#64748B]">
                  {st.computeMs}ms
                </span>
              </div>
            </div>

            {idx < spec.stages.length - 1 && (
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#CBD5E1] lg:block" />
            )}
          </React.Fragment>
        ))}
      </div>

      {validation.valid ? (
        <div className="flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs text-[#059669]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Architecture validated: all latency and observability constraints
            satisfied.
          </span>
        </div>
      ) : (
        <div className="space-y-1 rounded-lg border border-[#FDE68A] bg-[#FEF3C7] px-3.5 py-2.5 text-xs text-[#92400E]">
          {validation.issues.map((issue, i) => (
            <div key={i} className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{issue}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
