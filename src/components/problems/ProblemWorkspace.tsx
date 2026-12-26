"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Flag,
  KeyRound,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings,
  Sigma,
  Star,
  Sun,
  Terminal,
  X,
  XCircle,
} from "lucide-react";
import { ProblemDefinition, TestCase } from "@/data/problems";
import { pyodideRunner, PyodideStatus, TestCaseResult } from "@/lib/pyodide-runner";
import {
  markPaperStepDone,
  markProblemSolved,
  markProjectStepDone,
  saveProblemNote,
} from "@/lib/progress";
import { KatexBlock } from "@/components/ui/KatexBlock";
import { Button, DifficultyBadge, MonoTag } from "@/components/ui/DesignPrimitives";
import { ProblemVisualizer } from "./ProblemVisualizer";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#0B0D0E] font-mono text-xs text-[#6B7280]">
      Initializing Monaco Editor...
    </div>
  ),
});

type LeftTab = "description" | "theory" | "solution" | "submissions" | "notes";
type BottomTab = "testcase" | "result";

interface SubmissionEntry {
  id: string;
  timestamp: string;
  status: "Accepted" | "Wrong Answer" | "Error";
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
}

export function ProblemWorkspace({ problem }: { problem: ProblemDefinition }) {
  const [leftTab, setLeftTab] = useState<LeftTab>("description");
  const [bottomTab, setBottomTab] = useState<BottomTab>("testcase");
  const [language, setLanguage] = useState<"python" | "cpp">("python");
  const [code, setCode] = useState(problem.starterCode);
  const [starred, setStarred] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState(13);
  const [copied, setCopied] = useState(false);
  const [notes, setNotes] = useState("");
  const [reportNotice, setReportNotice] = useState(false);

  const [testCases, setTestCases] = useState<TestCase[]>(problem.testCases);
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [results, setResults] = useState<TestCaseResult[] | null>(null);
  const [pyStatus, setPyStatus] = useState<PyodideStatus>("idle");
  const [runError, setRunError] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionEntry[]>([]);

  const [roboOpen, setRoboOpen] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);

  const [projectCtx, setProjectCtx] = useState<{ slug: string; step: string } | null>(null);
  const [paperCtx, setPaperCtx] = useState<{ slug: string; step: number } | null>(null);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const p = sp.get("project");
      const paper = sp.get("paper");
      const s = sp.get("step");
      if (p && s) setProjectCtx({ slug: p, step: s });
      if (paper && s) setPaperCtx({ slug: paper, step: Number(s) });
    } catch {
      // ignore
    }
  }, [problem.slug]);

  useEffect(() => {
    setCode(language === "python" ? problem.starterCode : problem.cppStarterCode);
  }, [language, problem]);

  useEffect(() => {
    setTestCases(problem.testCases);
    setActiveCaseIdx(0);
    setResults(null);
    setRunError(null);
    try {
      const saved = window.localStorage.getItem(`iyaara.notes.${problem.slug}`);
      if (saved) setNotes(saved);
    } catch {
      // ignore
    }
  }, [problem]);

  const activeCase = testCases[activeCaseIdx] ?? testCases[0];
  const latestOutput =
    results && results[activeCaseIdx]?.actual
      ? results[activeCaseIdx].actual
      : null;

  const handleUpdateCaseInput = (paramName: string, value: string) => {
    setTestCases((prev) =>
      prev.map((tc, idx) =>
        idx === activeCaseIdx
          ? { ...tc, inputs: { ...tc.inputs, [paramName]: value } }
          : tc
      )
    );
  };

  const handleAddCase = () => {
    const base = testCases[0];
    const nextNum = testCases.length + 1;
    const newCase: TestCase = {
      id: `case-${nextNum}`,
      label: `Case ${nextNum}`,
      inputs: { ...base.inputs },
      expectedOutput: "",
    };
    setTestCases((prev) => [...prev, newCase]);
    setActiveCaseIdx(testCases.length);
  };

  const executeTests = async (isSubmit: boolean) => {
    if (language !== "python") {
      setBottomTab("result");
      setRunError("In-browser Pyodide runner executes Python/NumPy. Switch language to Python to run.");
      return;
    }

    setRunError(null);
    setBottomTab("result");

    try {
      const res = await pyodideRunner.runCode({
        code,
        functionName: problem.functionName,
        testCases,
        onStatus: (st) => setPyStatus(st),
      });
      setPyStatus("ready");
      setResults(res.results);

      const allPassed = res.results.length > 0 && res.results.every((r) => r.passed);
      if (allPassed) {
        markProblemSolved(problem.slug);
      }
      if (allPassed && projectCtx) {
        markProjectStepDone(projectCtx.slug, projectCtx.step);
        try {
          const key = `iyaara.project.completed.${projectCtx.slug}`;
          const existing = JSON.parse(window.localStorage.getItem(key) || "[]");
          const updated = Array.isArray(existing)
            ? Array.from(new Set([...existing, projectCtx.step]))
            : [projectCtx.step];
          window.localStorage.setItem(key, JSON.stringify(updated));
        } catch {
          // ignore
        }
      }
      if (allPassed && paperCtx) {
        markPaperStepDone(paperCtx.slug, paperCtx.step);
        try {
          const key = `iyaara.paper.completed.${paperCtx.slug}`;
          const existing = JSON.parse(window.localStorage.getItem(key) || "[]");
          const updated = Array.isArray(existing)
            ? Array.from(new Set([...existing, paperCtx.step]))
            : [paperCtx.step];
          window.localStorage.setItem(key, JSON.stringify(updated));
        } catch {
          // ignore
        }
      }

      if (isSubmit) {
        const passedCount = res.results.filter((r) => r.passed).length;
        const totalMs = res.results.reduce((s, r) => s + r.runtimeMs, 0);
        const hasErr = res.results.some((r) => r.error);
        const entry: SubmissionEntry = {
          id: `${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          status:
            passedCount === res.results.length
              ? "Accepted"
              : hasErr
                ? "Error"
                : "Wrong Answer",
          passedCount,
          totalCount: res.results.length,
          runtimeMs: Number(totalMs.toFixed(2)),
        };
        setSubmissions((prev) => [entry, ...prev]);
        setLeftTab("submissions");
      }
    } catch (err) {
      setPyStatus("error");
      setRunError(
        err instanceof Error ? err.message : "Failed to execute Python code in Pyodide."
      );
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const handleMethodChange = (method: "euler" | "quat") => {
    if (activeCase && "method" in activeCase.inputs) {
      handleUpdateCaseInput("method", `"${method}"`);
    }
  };

  const activeMethodValue = activeCase?.inputs?.method?.includes("quat")
    ? "quat"
    : "euler";

  return (
    <div
      className={`-mx-4 -my-6 flex h-[calc(100vh-3.5rem)] flex-col sm:-mx-6 lg:-mx-8 lg:-my-8 ${
        highContrast ? "bg-[#070809]" : "bg-[#0B0D0E]"
      }`}
    >
      {/* 1. Top Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#22272B] bg-[#121517] px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 text-xs">
            {projectCtx ? (
              <>
                <Link
                  href={`/projects/${projectCtx.slug}`}
                  className="text-[#10B981] hover:text-[#22C55E] transition-colors font-medium"
                >
                  Back to Project
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </>
            ) : paperCtx ? (
              <>
                <Link
                  href={`/papers/${paperCtx.slug}`}
                  className="text-[#10B981] hover:text-[#22C55E] transition-colors font-medium"
                >
                  Back to Paper
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </>
            ) : (
              <>
                <Link
                  href="/problems"
                  className="text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
                >
                  Problems
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </>
            )}
            <span className="truncate font-semibold text-[#F3F4F6]">
              {problem.title}
            </span>
          </div>

          <DifficultyBadge difficulty={problem.difficulty} />

          <button
            type="button"
            onClick={() => setStarred((s) => !s)}
            aria-label="Toggle favorite"
            className="rounded p-1 text-[#6B7280] hover:bg-[#181C1F] hover:text-[#F59E0B] cursor-pointer"
          >
            <Star
              className={`h-4 w-4 ${
                starred ? "fill-[#F59E0B] text-[#F59E0B]" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setHighContrast((h) => !h)}
            aria-label="Toggle contrast theme"
            title="Toggle contrast"
            className="rounded p-1 text-[#6B7280] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
          >
            {highContrast ? (
              <Sun className="h-4 w-4 text-[#F59E0B]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-md border border-[#22272B] bg-[#0B0D0E] px-2.5 py-1 font-mono text-[11px] text-[#9CA3AF] sm:inline-flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                pyStatus === "ready"
                  ? "bg-[#10B981]"
                  : pyStatus === "loading" || pyStatus === "running"
                    ? "animate-pulse bg-[#F59E0B]"
                    : pyStatus === "error"
                      ? "bg-[#EF4444]"
                      : "bg-[#6B7280]"
              }`}
            />
            {pyStatus === "loading"
              ? "Loading NumPy..."
              : pyStatus === "running"
                ? "Executing..."
                : pyStatus === "ready"
                  ? "Pyodide Ready"
                  : pyStatus === "error"
                    ? "Worker Error"
                    : "Pyodide Idle"}
          </span>

          <Button
            size="sm"
            variant="secondary"
            onClick={() => executeTests(false)}
            disabled={pyStatus === "loading" || pyStatus === "running"}
          >
            <Play className="h-3.5 w-3.5 text-[#10B981]" />
            Run
          </Button>

          <Button
            size="sm"
            variant="primary"
            onClick={() => executeTests(true)}
            disabled={pyStatus === "loading" || pyStatus === "running"}
          >
            <Send className="h-3.5 w-3.5" />
            Submit
          </Button>
        </div>
      </div>

      {/* Main Split-Pane IDE */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
        {/* 2. Left Pane: Tabbed Content + Embedded Visualizer */}
        <div className="flex min-h-0 flex-col border-b border-[#22272B] lg:border-b-0 lg:border-r">
          {/* Left Tab Bar */}
          <div className="flex items-center justify-between border-b border-[#22272B] bg-[#121517] px-3">
            <div className="flex items-center gap-1 overflow-x-auto py-1.5">
              {(
                [
                  { id: "description", label: "Description" },
                  { id: "theory", label: "Theory", icon: Sigma },
                  { id: "solution", label: "Solution", icon: KeyRound },
                  { id: "submissions", label: "Submissions" },
                  { id: "notes", label: "Notes" },
                ] as const
              ).map((tab) => {
                const active = leftTab === tab.id;
                const Icon = "icon" in tab ? tab.icon : undefined;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#181C1F] text-[#F3F4F6] shadow-[inset_0_0_0_1px_#22272B]"
                        : "text-[#9CA3AF] hover:bg-[#181C1F]/60 hover:text-[#F3F4F6]"
                    }`}
                  >
                    {Icon && (
                      <Icon
                        className={`h-3.5 w-3.5 ${
                          active ? "text-[#10B981]" : "text-[#6B7280]"
                        }`}
                      />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setReportNotice(true);
                setTimeout(() => setReportNotice(false), 2000);
              }}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#6B7280] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
            >
              <Flag className="h-3 w-3" />
              <span>{reportNotice ? "Reported" : "Report"}</span>
            </button>
          </div>

          {/* Upper Scrollable Area */}
          <div className="min-h-0 flex-1 overflow-y-auto p-5 space-y-5">
            {leftTab === "description" && (
              <>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MonoTag>{problem.track}</MonoTag>
                    <MonoTag>{problem.functionName}()</MonoTag>
                  </div>
                  <p className="text-sm leading-relaxed text-[#F3F4F6]">
                    {problem.description}
                  </p>
                </div>

                <div className="space-y-2">
                  {problem.formulas.map((f) => (
                    <KatexBlock key={f.label} label={f.label} tex={f.tex} />
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Input / Output Contract
                  </h3>
                  <ul className="space-y-1.5 rounded-xl border border-[#22272B] bg-[#121517] p-4">
                    {problem.contracts.map((c, idx) => (
                      <li
                        key={idx}
                        className="font-mono text-xs leading-relaxed text-[#9CA3AF]"
                      >
                        <span className="mr-2 text-[#10B981]">•</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {leftTab === "theory" && (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#F3F4F6]">
                  {problem.theory.summary}
                </p>
                {problem.theory.formulas.map((f) => (
                  <KatexBlock key={f.label} label={f.label} tex={f.tex} />
                ))}
                <div className="space-y-2 rounded-xl border border-[#22272B] bg-[#121517] p-4">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#10B981]">
                    Key Takeaways
                  </h4>
                  <ul className="space-y-2">
                    {problem.theory.keyPoints.map((pt, i) => (
                      <li key={i} className="text-xs leading-relaxed text-[#9CA3AF]">
                        {i + 1}. {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {leftTab === "solution" && (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#9CA3AF]">
                  {problem.solutionExplanation}
                </p>
                <div className="overflow-hidden rounded-xl border border-[#22272B] bg-[#121517]">
                  <div className="flex items-center justify-between border-b border-[#22272B] px-4 py-2 font-mono text-xs text-[#9CA3AF]">
                    <span>reference_solution.py</span>
                    <button
                      type="button"
                      onClick={() => setCode(problem.solutionCode)}
                      className="text-[#10B981] hover:text-[#22C55E] cursor-pointer"
                    >
                      Load into editor
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#F3F4F6]">
                    <code>{problem.solutionCode}</code>
                  </pre>
                </div>
              </div>
            )}

            {leftTab === "submissions" && (
              <div className="space-y-3">
                {submissions.length === 0 ? (
                  <div className="rounded-xl border border-[#22272B] bg-[#121517] p-6 text-center text-xs text-[#9CA3AF]">
                    No submissions yet. Click{" "}
                    <span className="font-semibold text-[#10B981]">Submit</span>{" "}
                    to evaluate all test cases and record a run.
                  </div>
                ) : (
                  submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between rounded-xl border border-[#22272B] bg-[#121517] px-4 py-3"
                    >
                      <div className="space-y-0.5">
                        <div
                          className={`text-xs font-semibold ${
                            sub.status === "Accepted"
                              ? "text-[#10B981]"
                              : sub.status === "Wrong Answer"
                                ? "text-[#F59E0B]"
                                : "text-[#EF4444]"
                          }`}
                        >
                          {sub.status}
                        </div>
                        <div className="font-mono text-[11px] text-[#6B7280]">
                          {sub.passedCount}/{sub.totalCount} cases •{" "}
                          {sub.timestamp}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#9CA3AF]">
                        {sub.runtimeMs} ms
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {leftTab === "notes" && (
              <div className="space-y-2">
                <label className="block font-mono text-xs text-[#9CA3AF]">
                  Personal Scratchpad (saved locally)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNotes(val);
                    saveProblemNote(problem.slug, val);
                    try {
                      window.localStorage.setItem(
                        `iyaara.notes.${problem.slug}`,
                        val
                      );
                    } catch {
                      // ignore
                    }
                  }}
                  placeholder="Jot down Lie algebra derivations, Jacobian shapes, or edge cases..."
                  className="h-56 w-full rounded-xl border border-[#22272B] bg-[#121517] p-3.5 font-mono text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Lower Collapsible Visualization Panel */}
          <ProblemVisualizer
            problem={problem}
            latestOutput={latestOutput}
            activeMethod={activeMethodValue}
            onMethodChange={handleMethodChange}
          />
        </div>

        {/* 3. Right Pane: Vertical Split (Monaco Editor + Testcase Drawer) */}
        <div className="relative flex min-h-0 flex-col">
          {/* Top Half: Monaco Code Editor */}
          <div className="flex min-h-[300px] flex-1 flex-col border-b border-[#22272B]">
            {/* Editor Toolbar */}
            <div className="flex items-center justify-between border-b border-[#22272B] bg-[#121517] px-3 py-1.5">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as "python" | "cpp")
                  }
                  aria-label="Programming language"
                  className="rounded-md border border-[#22272B] bg-[#0B0D0E] px-2.5 py-1 font-mono text-xs text-[#F3F4F6] focus:border-[#10B981] focus:outline-none cursor-pointer"
                >
                  <option value="python">Python 3 (NumPy)</option>
                  <option value="cpp">C++20 (Eigen)</option>
                </select>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCode(
                      language === "python"
                        ? problem.starterCode
                        : problem.cppStarterCode
                    )
                  }
                  title="Reset code"
                  className="rounded p-1.5 text-[#9CA3AF] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy code"
                  className="rounded p-1.5 text-[#9CA3AF] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize((f) => (f === 13 ? 14 : 13))}
                  title={`Toggle font size (${fontSize}px)`}
                  className="rounded p-1.5 text-[#9CA3AF] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setBottomTab("result")}
                  title="Open console / test result"
                  className="rounded p-1.5 text-[#9CA3AF] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 bg-[#0B0D0E]">
              <MonacoEditor
                height="100%"
                language={language === "python" ? "python" : "cpp"}
                value={code}
                onChange={(val) => setCode(val ?? "")}
                theme="vs-dark"
                beforeMount={(monaco) => {
                  monaco.editor.defineTheme("iyaara-obsidian", {
                    base: "vs-dark",
                    inherit: true,
                    rules: [],
                    colors: {
                      "editor.background": "#0B0D0E",
                      "editorGutter.background": "#0B0D0E",
                      "editorLineNumber.foreground": "#4B5563",
                      "editorLineNumber.activeForeground": "#10B981",
                      "editor.lineHighlightBackground": "#121517",
                    },
                  });
                }}
                onMount={(_editor, monaco) => {
                  monaco.editor.setTheme("iyaara-obsidian");
                }}
                options={{
                  minimap: { enabled: false },
                  fontSize,
                  fontFamily: "var(--font-jetbrains-mono), monospace",
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  padding: { top: 12, bottom: 12 },
                  automaticLayout: true,
                }}
              />
            </div>
          </div>

          {/* Bottom Half: Testcase & Test Result Drawer */}
          <div className="flex h-[270px] shrink-0 flex-col bg-[#0B0D0E]">
            {/* Drawer Tab Bar */}
            <div className="flex items-center justify-between border-b border-[#22272B] bg-[#121517] px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBottomTab("testcase")}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    bottomTab === "testcase"
                      ? "bg-[#181C1F] text-[#F3F4F6] shadow-[inset_0_0_0_1px_#22272B]"
                      : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  Testcase
                </button>
                <button
                  type="button"
                  onClick={() => setBottomTab("result")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    bottomTab === "result"
                      ? "bg-[#181C1F] text-[#F3F4F6] shadow-[inset_0_0_0_1px_#22272B]"
                      : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  <span>Test Result</span>
                  {results && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        results.every((r) => r.passed)
                          ? "bg-[#10B981]"
                          : "bg-[#EF4444]"
                      }`}
                    />
                  )}
                </button>
              </div>
            </div>

            {/* Case Pill Tabs */}
            <div className="flex items-center gap-1.5 border-b border-[#22272B] px-3 py-2">
              {testCases.map((tc, idx) => {
                const active = idx === activeCaseIdx;
                const res = results?.[idx];
                return (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => setActiveCaseIdx(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                      active
                        ? "border-[#2E353B] bg-[#181C1F] text-[#F3F4F6]"
                        : "border-[#22272B] bg-[#121517] text-[#9CA3AF] hover:text-[#F3F4F6]"
                    }`}
                  >
                    {res &&
                      (res.passed ? (
                        <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                      ) : (
                        <XCircle className="h-3 w-3 text-[#EF4444]" />
                      ))}
                    <span>{tc.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleAddCase}
                aria-label="Add test case"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#22272B] bg-[#121517] text-[#9CA3AF] hover:border-[#2E353B] hover:text-[#F3F4F6] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
              {bottomTab === "testcase" && activeCase && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {problem.params.map((p) => (
                    <div key={p.name} className="space-y-1">
                      <label className="block font-mono text-[11px] text-[#9CA3AF]">
                        {p.name} =
                      </label>
                      <input
                        type="text"
                        value={activeCase.inputs[p.name] ?? p.defaultValue}
                        onChange={(e) =>
                          handleUpdateCaseInput(p.name, e.target.value)
                        }
                        className="w-full rounded-lg border border-[#22272B] bg-[#121517] px-3 py-1.5 font-mono text-xs text-[#F3F4F6] focus:border-[#10B981] focus:outline-none"
                      />
                      <div className="font-mono text-[10px] text-[#6B7280]">
                        {p.typeHint}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {bottomTab === "result" && (
                <div className="space-y-3">
                  {runError && (
                    <div className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 p-3 font-mono text-xs text-[#EF4444]">
                      {runError}
                    </div>
                  )}

                  {!results && !runError && (
                    <div className="flex h-28 items-center justify-center font-mono text-xs text-[#6B7280]">
                      Click Run to execute NumPy tests in Pyodide.
                    </div>
                  )}

                  {results && results[activeCaseIdx] && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-xs font-medium ${
                            results[activeCaseIdx].passed
                              ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
                              : "border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]"
                          }`}
                        >
                          {results[activeCaseIdx].passed
                            ? "Accepted"
                            : results[activeCaseIdx].error
                              ? "Runtime Error"
                              : "Wrong Answer"}
                        </span>
                        <span className="font-mono text-xs text-[#9CA3AF]">
                          Runtime: {results[activeCaseIdx].runtimeMs} ms
                        </span>
                      </div>

                      {results[activeCaseIdx].error ? (
                        <pre className="overflow-x-auto rounded-lg border border-[#EF4444]/25 bg-[#121517] p-2.5 font-mono text-[11px] text-[#EF4444]">
                          {results[activeCaseIdx].error}
                        </pre>
                      ) : (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="rounded-lg border border-[#22272B] bg-[#121517] p-2.5">
                            <div className="mb-1 font-mono text-[10px] uppercase text-[#6B7280]">
                              Actual Output
                            </div>
                            <div className="font-mono text-xs text-[#F3F4F6]">
                              {JSON.stringify(results[activeCaseIdx].actual)}
                            </div>
                          </div>
                          <div className="rounded-lg border border-[#22272B] bg-[#121517] p-2.5">
                            <div className="mb-1 font-mono text-[10px] uppercase text-[#6B7280]">
                              Expected
                            </div>
                            <div className="font-mono text-xs text-[#9CA3AF]">
                              {results[activeCaseIdx].expected || "Custom case"}
                            </div>
                          </div>
                        </div>
                      )}

                      {results[activeCaseIdx].stdout && (
                        <div className="rounded-lg border border-[#22272B] bg-[#121517] p-2.5">
                          <div className="mb-1 font-mono text-[10px] uppercase text-[#6B7280]">
                            stdout
                          </div>
                          <pre className="font-mono text-xs text-[#9CA3AF]">
                            {results[activeCaseIdx].stdout}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Floating Bottom-Right "Ask Robo" AI Hint Pill */}
          <div className="absolute bottom-4 right-4 z-20">
            {roboOpen && (
              <div className="mb-2.5 w-80 rounded-xl border border-[#22272B] bg-[#121517] p-4 shadow-2xl">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#10B981]">
                    <Bot className="h-4 w-4" />
                    <span>Robo Hint ({hintIdx + 1}/{problem.hints.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoboOpen(false)}
                    className="text-[#6B7280] hover:text-[#F3F4F6] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[#F3F4F6]">
                  {problem.hints[hintIdx]}
                </p>
                {problem.hints.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setHintIdx((i) => (i + 1) % problem.hints.length)
                    }
                    className="mt-3 font-mono text-[11px] text-[#10B981] hover:text-[#22C55E] cursor-pointer"
                  >
                    Next hint →
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setRoboOpen((o) => !o)}
              className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/35 bg-[#121517] px-3.5 py-2 text-xs font-medium text-[#F3F4F6] shadow-lg transition-all hover:border-[#10B981] hover:bg-[#181C1F] cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5 text-[#10B981]" />
              <span>Ask Robo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
