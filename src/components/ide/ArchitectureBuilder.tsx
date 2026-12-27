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
    <div className="rounded-xl border border-[#22272B] bg-[#121517] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#22272B] pb-2.5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#F59E0B]">
            MODALITY 04 // SYSTEM ARCHITECTURE CANVAS
          </span>
          <h3 className="text-sm font-semibold text-[#F3F4F6]">{spec.title}</h3>
          <p className="mt-0.5 text-xs text-[#9CA3AF]">{spec.prompt}</p>
        </div>
        <div className="rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3 py-1.5 font-mono text-xs">
          Latency:{" "}
          <span
            className={
              validation.totalLatency <= spec.maxLatencyMs
                ? "text-[#10B981]"
                : "text-[#EF4444]"
            }
          >
            {validation.totalLatency} ms
          </span>
        </div>
      </div>

      {/* Interactive Node Graph */}
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        {spec.stages.map((st, idx) => (
          <React.Fragment key={st.id}>
            <div
              className={`flex-1 rounded-lg border p-3 transition-colors ${
                wired[st.id]
                  ? "border-[#22272B] bg-[#0B0D0E]"
                  : "border-[#EF4444]/40 bg-[#0B0D0E]/50 opacity-60"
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
                  <Cpu className="h-3.5 w-3.5 text-[#10B981]" />
                  <span className="text-xs font-semibold text-[#F3F4F6]">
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
                  className="rounded border border-[#22272B] bg-[#121517] px-2 py-0.5 font-mono text-[11px] text-[#06B6D4] focus:outline-none cursor-pointer"
                >
                  {st.allowedRatesHz.map((hz) => (
                    <option key={hz} value={hz}>
                      {hz} Hz
                    </option>
                  ))}
                </select>
                <span className="font-mono text-[10px] text-[#6B7280]">
                  {st.computeMs}ms
                </span>
              </div>
            </div>

            {idx < spec.stages.length - 1 && (
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#2E353B] lg:block" />
            )}
          </React.Fragment>
        ))}
      </div>

      {validation.valid ? (
        <div className="flex items-center gap-2 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-2.5 text-xs text-[#10B981]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Architecture validated: all latency and observability constraints
            satisfied.
          </span>
        </div>
      ) : (
        <div className="space-y-1 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3.5 py-2.5 text-xs text-[#F59E0B]">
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
