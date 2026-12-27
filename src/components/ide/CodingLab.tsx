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
    <div className="flex h-64 items-center justify-center bg-[#0B0D0E] font-mono text-xs text-[#6B7280]">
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
    <div className="rounded-xl border border-[#22272B] bg-[#121517] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#22272B] px-4 py-2.5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#10B981]">
            MODALITY 03 // IN-BROWSER PYTHON + NUMPY LAB
          </span>
          <h3 className="text-sm font-semibold text-[#F3F4F6]">
            {spec.functionName}()
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCode(spec.starterCode)}
            className="inline-flex items-center gap-1 rounded-md border border-[#22272B] bg-[#0B0D0E] px-2.5 py-1.5 font-mono text-xs text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <Button
            size="sm"
            variant="primary"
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

      <div className="h-64 border-b border-[#22272B] bg-[#0B0D0E]">
        <MonacoEditor
          height="100%"
          language="python"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "var(--font-jetbrains-mono), monospace",
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>

      <div className="space-y-2 p-4 bg-[#0B0D0E]">
        {errorMsg && (
          <div className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 p-3 font-mono text-xs text-[#EF4444]">
            {errorMsg}
          </div>
        )}
        {!results && !errorMsg && (
          <p className="font-mono text-xs text-[#6B7280]">
            Click Run Tests to execute NumPy verification in Pyodide.
          </p>
        )}
        {results && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {results.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-lg border border-[#22272B] bg-[#121517] px-3 py-2"
              >
                <div className="flex items-center gap-2 font-mono text-xs">
                  {r.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#EF4444]" />
                  )}
                  <span className="text-[#F3F4F6]">{r.label}</span>
                </div>
                <span className="font-mono text-[11px] text-[#9CA3AF]">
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
