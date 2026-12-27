"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, Play, RotateCcw, XCircle } from "lucide-react";
import { CodingLabSpec } from "@/types/curriculum";
import { pyodideRunner, PyodideStatus, TestCaseResult } from "@/lib/pyodide-runner";
import { Button } from "@/components/ui/DesignPrimitives";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center bg-[#FAFAFC] font-mono text-xs text-[#64748B]">
      Loading Monaco Python IDE...
    </div>
  ),
});

export function CodingLab({
  spec,
  onPassedAll,
}: {
  spec: CodingLabSpec;
  onPassedAll?: () => void;
}) {
  const [code, setCode] = useState(spec.starterCode);
  const [status, setStatus] = useState<PyodideStatus>("idle");
  const [results, setResults] = useState<TestCaseResult[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRun = async () => {
    setErrorMsg(null);
    try {
      const res = await pyodideRunner.runCode({
        code,
        functionName: spec.functionName,
        testCases: spec.testCases,
        onStatus: (s) => setStatus(s),
      });
      setStatus("ready");
      setResults(res.results);
      if (res.results.length > 0 && res.results.every((r) => r.passed)) {
        onPassedAll?.();
      }
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to run Pyodide worker."
      );
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5EC] bg-[#F8F9FB] px-4 py-2.5">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5B21B6]">
            MODALITY 03 // IN-BROWSER PYTHON + NUMPY LAB
          </span>
          <h3 className="font-mono text-sm font-semibold text-[#0F172A]">
            {spec.functionName}()
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCode(spec.starterCode)}
            className="inline-flex items-center gap-1 rounded-md border border-[#E2E5EC] bg-[#FFFFFF] px-2.5 py-1.5 font-mono text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <Button
            size="sm"
            variant="emerald"
            onClick={() => void handleRun()}
            disabled={status === "loading" || status === "running"}
          >
            <Play className="h-3.5 w-3.5" />
            {status === "loading"
              ? "Loading NumPy..."
              : status === "running"
                ? "Running..."
                : "Run Tests"}
          </Button>
        </div>
      </div>

      <div className="h-64 border-b border-[#E2E5EC] bg-[#FAFAFC]">
        <MonacoEditor
          height="100%"
          language="python"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          theme="vs"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "var(--font-jetbrains-mono), monospace",
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>

      <div className="space-y-2 bg-[#F8F9FB] p-4">
        {errorMsg && (
          <div className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-3 font-mono text-xs text-[#DC2626]">
            {errorMsg}
          </div>
        )}
        {!results && !errorMsg && (
          <p className="font-mono text-xs text-[#64748B]">
            Click Run Tests to execute NumPy verification in Pyodide.
          </p>
        )}
        {results && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {results.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-3 py-2"
              >
                <div className="flex items-center gap-2 font-mono text-xs">
                  {r.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#DC2626]" />
                  )}
                  <span className="text-[#0F172A]">{r.label}</span>
                </div>
                <span className="font-mono text-[11px] text-[#475569]">
                  {r.runtimeMs} ms
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
