"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Flag,
  KeyRound,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings,
  Sigma,
  Star,
  Terminal,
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
import { recordCloudSubmission, upsertCloudNote } from "@/lib/supabase";
import { MathBlock } from "@/components/ui/Math";
import { Button, DifficultyBadge, MonoTag } from "@/components/ui/DesignPrimitives";
import { ProblemVisualizer } from "./ProblemVisualizer";
import { AskRoboDrawer } from "./AskRoboDrawer";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#FAFAFC] font-mono text-xs text-[#64748B]">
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
      if (allPassed) markProblemSolved(problem.slug);
      if (allPassed && projectCtx) {
        markProjectStepDone(projectCtx.slug, projectCtx.step);
      }
      if (allPassed && paperCtx) {
        markPaperStepDone(paperCtx.slug, paperCtx.step);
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
        void recordCloudSubmission({
          problemId: problem.slug,
          status: entry.status,
          code,
          runtimeMs: entry.runtimeMs,
        });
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
    <div className="-mx-4 -my-6 flex h-[calc(100vh-3.5rem)] flex-col bg-[#F8F9FB] sm:-mx-6 lg:-mx-8 lg:-my-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5EC] bg-[#FFFFFF] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            {projectCtx ? (
              <Link
                href={`/projects/${projectCtx.slug}`}
                className="font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                Back to Project
              </Link>
            ) : paperCtx ? (
              <Link
                href={`/papers/${paperCtx.slug}`}
                className="font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                Back to Paper
              </Link>
            ) : (
              <Link
                href="/study-plans"
                className="text-[#475569] hover:text-[#0F172A]"
              >
                Study Plans
              </Link>
            )}
            <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
            <span className="truncate font-semibold text-[#0F172A]">
              {problem.title}
            </span>
          </div>

          <DifficultyBadge difficulty={problem.difficulty} />

          <button
            type="button"
            onClick={() => setStarred((s) => !s)}
            aria-label="Toggle favorite"
            className="rounded p-1 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#D97706] cursor-pointer"
          >
            <Star className={`h-4 w-4 ${starred ? "fill-[#D97706] text-[#D97706]" : ""}`} />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-md border border-[#E2E5EC] bg-[#F8F9FB] px-2.5 py-1 font-mono text-[11px] text-[#475569] sm:inline-flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                pyStatus === "ready"
                  ? "bg-[#059669]"
                  : pyStatus === "loading" || pyStatus === "running"
                    ? "animate-pulse bg-[#D97706]"
                    : pyStatus === "error"
                      ? "bg-[#DC2626]"
                      : "bg-[#94A3B8]"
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
            <Play className="h-3.5 w-3.5 text-[#2563EB]" />
            Run
          </Button>

          <Button
            size="sm"
            variant="emerald"
            onClick={() => executeTests(true)}
            disabled={pyStatus === "loading" || pyStatus === "running"}
          >
            <Send className="h-3.5 w-3.5" />
            Submit
          </Button>
        </div>
      </div>

      {/* Split-Pane IDE */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
        {/* Left Pane */}
        <div className="flex min-h-0 flex-col border-b border-[#E2E5EC] bg-[#FFFFFF] lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-[#E2E5EC] bg-[#F8F9FB] px-3">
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
                    className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#FFFFFF] text-[#2563EB] shadow-xs"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {Icon && (
                      <Icon className={`h-3.5 w-3.5 ${active ? "text-[#2563EB]" : "text-[#64748B]"}`} />
                    )}
                    <span>{tab.label}</span>
                    {active && (
                      <motion.span
                        layoutId="problem-left-tab"
                        className="absolute inset-x-1.5 -bottom-1.5 h-[2px] rounded-full bg-[#2563EB]"
                      />
                    )}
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
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            >
              <Flag className="h-3 w-3" />
              <span>{reportNotice ? "Reported" : "Report"}</span>
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5 space-y-5">
            {leftTab === "description" && (
              <>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MonoTag>{problem.track}</MonoTag>
                    <MonoTag>{problem.functionName}()</MonoTag>
                  </div>
                  <p className="text-sm leading-relaxed text-[#0F172A]">
                    {problem.description}
                  </p>
                </div>

                <div className="space-y-2">
                  {problem.formulas.map((f) => (
                    <MathBlock key={f.label} label={f.label} tex={f.tex} />
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]">
                    Input / Output Contract
                  </h3>
                  <ul className="space-y-1.5 rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-4">
                    {problem.contracts.map((c, idx) => (
                      <li key={idx} className="font-mono text-xs leading-relaxed text-[#475569]">
                        <span className="mr-2 text-[#2563EB]">•</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {leftTab === "theory" && (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#0F172A]">
                  {problem.theory.summary}
                </p>
                {problem.theory.formulas.map((f) => (
                  <MathBlock key={f.label} label={f.label} tex={f.tex} />
                ))}
                <div className="space-y-2 rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-4">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Key Takeaways
                  </h4>
                  <ul className="space-y-2">
                    {problem.theory.keyPoints.map((pt, i) => (
                      <li key={i} className="text-xs leading-relaxed text-[#475569]">
                        {i + 1}. {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {leftTab === "solution" && (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#475569]">
                  {problem.solutionExplanation}
                </p>
                <div className="overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#F8F9FB]">
                  <div className="flex items-center justify-between border-b border-[#E2E5EC] bg-[#FFFFFF] px-4 py-2 font-mono text-xs text-[#475569]">
                    <span>reference_solution.py</span>
                    <button
                      type="button"
                      onClick={() => setCode(problem.solutionCode)}
                      className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                    >
                      Load into editor
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#0F172A]">
                    <code>{problem.solutionCode}</code>
                  </pre>
                </div>
              </div>
            )}

            {leftTab === "submissions" && (
              <div className="space-y-3">
                {submissions.length === 0 ? (
                  <div className="rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-6 text-center text-xs text-[#475569]">
                    No submissions yet. Click{" "}
                    <span className="font-semibold text-[#059669]">Submit</span>{" "}
                    to evaluate all test cases.
                  </div>
                ) : (
                  submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] px-4 py-3"
                    >
                      <div className="space-y-0.5">
                        <div
                          className={`text-xs font-semibold ${
                            sub.status === "Accepted"
                              ? "text-[#059669]"
                              : sub.status === "Wrong Answer"
                                ? "text-[#B45309]"
                                : "text-[#DC2626]"
                          }`}
                        >
                          {sub.status}
                        </div>
                        <div className="font-mono text-[11px] text-[#64748B]">
                          {sub.passedCount}/{sub.totalCount} cases • {sub.timestamp}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#475569]">
                        {sub.runtimeMs} ms
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {leftTab === "notes" && (
              <div className="space-y-2">
                <label className="block font-mono text-xs text-[#475569]">
                  Personal Scratchpad (saved locally)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNotes(val);
                    saveProblemNote(problem.slug, val);
                    void upsertCloudNote(problem.slug, val);
                  }}
                  placeholder="Jot down Lie algebra derivations, Jacobian shapes, or edge cases..."
                  className="h-56 w-full rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-3.5 font-mono text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            )}
          </div>

          <ProblemVisualizer
            problem={problem}
            latestOutput={latestOutput}
            activeMethod={activeMethodValue}
            onMethodChange={handleMethodChange}
          />
        </div>

        {/* Right Pane */}
        <div className="relative flex min-h-0 flex-col bg-[#FFFFFF]">
          <div className="flex min-h-[300px] flex-1 flex-col border-b border-[#E2E5EC]">
            <div className="flex items-center justify-between border-b border-[#E2E5EC] bg-[#F8F9FB] px-3 py-1.5">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as "python" | "cpp")}
                aria-label="Programming language"
                className="rounded-md border border-[#E2E5EC] bg-[#FFFFFF] px-2.5 py-1 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="python">Python 3 (NumPy)</option>
                <option value="cpp">C++20 (Eigen)</option>
              </select>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCode(
                      language === "python" ? problem.starterCode : problem.cppStarterCode
                    )
                  }
                  title="Reset code"
                  className="rounded p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy code"
                  className="rounded p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize((f) => (f === 13 ? 14 : 13))}
                  title={`Toggle font size (${fontSize}px)`}
                  className="rounded p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setBottomTab("result")}
                  title="Open test result"
                  className="rounded p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 bg-[#FAFAFC]">
              <MonacoEditor
                height="100%"
                language={language === "python" ? "python" : "cpp"}
                value={code}
                onChange={(val) => setCode(val ?? "")}
                theme="vs"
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

          <div className="flex h-[270px] shrink-0 flex-col bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E2E5EC] bg-[#F8F9FB] px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBottomTab("testcase")}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    bottomTab === "testcase"
                      ? "bg-[#FFFFFF] text-[#0F172A] shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  Testcase
                </button>
                <button
                  type="button"
                  onClick={() => setBottomTab("result")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    bottomTab === "result"
                      ? "bg-[#FFFFFF] text-[#0F172A] shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  <span>Test Result</span>
                  {results && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        results.every((r) => r.passed) ? "bg-[#059669]" : "bg-[#DC2626]"
                      }`}
                    />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 border-b border-[#E2E5EC] px-3 py-2">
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
                        ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#2563EB]"
                        : "border-[#E2E5EC] bg-[#F8F9FB] text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {res &&
                      (res.passed ? (
                        <CheckCircle2 className="h-3 w-3 text-[#059669]" />
                      ) : (
                        <XCircle className="h-3 w-3 text-[#DC2626]" />
                      ))}
                    <span>{tc.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleAddCase}
                aria-label="Add test case"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E2E5EC] bg-[#F8F9FB] text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
              {bottomTab === "testcase" && activeCase && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {problem.params.map((p) => (
                    <div key={p.name} className="space-y-1">
                      <label className="block font-mono text-[11px] text-[#475569]">
                        {p.name} =
                      </label>
                      <input
                        type="text"
                        value={activeCase.inputs[p.name] ?? p.defaultValue}
                        onChange={(e) => handleUpdateCaseInput(p.name, e.target.value)}
                        className="w-full rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-1.5 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                      />
                      <div className="font-mono text-[10px] text-[#64748B]">
                        {p.typeHint}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {bottomTab === "result" && (
                <div className="space-y-3">
                  {runError && (
                    <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 font-mono text-xs text-[#DC2626]">
                      {runError}
                    </div>
                  )}

                  {!results && !runError && (
                    <div className="flex h-28 items-center justify-center font-mono text-xs text-[#64748B]">
                      Click Run to execute NumPy tests in Pyodide.
                    </div>
                  )}

                  {results && results[activeCaseIdx] && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-xs font-medium ${
                            results[activeCaseIdx].passed
                              ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                              : "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]"
                          }`}
                        >
                          {results[activeCaseIdx].passed
                            ? "Accepted"
                            : results[activeCaseIdx].error
                              ? "Runtime Error"
                              : "Wrong Answer"}
                        </span>
                        <span className="font-mono text-xs text-[#475569]">
                          Runtime: {results[activeCaseIdx].runtimeMs} ms
                        </span>
                      </div>

                      {results[activeCaseIdx].error ? (
                        <pre className="overflow-x-auto rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-2.5 font-mono text-[11px] text-[#DC2626]">
                          {results[activeCaseIdx].error}
                        </pre>
                      ) : (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-2.5">
                            <div className="mb-1 font-mono text-[10px] uppercase text-[#64748B]">
                              Actual Output
                            </div>
                            <div className="font-mono text-xs text-[#0F172A]">
                              {JSON.stringify(results[activeCaseIdx].actual)}
                            </div>
                          </div>
                          <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-2.5">
                            <div className="mb-1 font-mono text-[10px] uppercase text-[#64748B]">
                              Expected
                            </div>
                            <div className="font-mono text-xs text-[#475569]">
                              {results[activeCaseIdx].expected || "Custom case"}
                            </div>
                          </div>
                        </div>
                      )}

                      {results[activeCaseIdx].stdout && (
                        <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-2.5">
                          <div className="mb-1 font-mono text-[10px] uppercase text-[#64748B]">
                            stdout
                          </div>
                          <pre className="font-mono text-xs text-[#475569]">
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

          <AskRoboDrawer
            problemTitle={problem.title}
            problemDescription={problem.description}
            learnerCode={code}
            latestError={results?.find((r) => r.error)?.error ?? runError ?? null}
            fallbackHints={problem.hints}
          />
        </div>
      </div>
    </div>
  );
}
