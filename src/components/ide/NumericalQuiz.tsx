"use client";

import React, { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { NumericalQuizSpec } from "@/types/curriculum";
import { KatexBlock } from "@/components/ui/KatexBlock";
import { Button } from "@/components/ui/DesignPrimitives";

export function NumericalQuiz({
  spec,
  onQuizPassed,
}: {
  spec: NumericalQuizSpec;
  onQuizPassed?: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleGrade = () => {
    const nextGraded: Record<string, boolean> = {};
    let allCorrect = true;

    for (const q of spec.questions) {
      const raw = (answers[q.id] ?? "").trim();
      if (q.kind === "mcq") {
        const ok = raw === q.correctOptionId;
        nextGraded[q.id] = ok;
        if (!ok) allCorrect = false;
      } else {
        const parsed = Number(raw);
        const expected = q.expectedValue ?? 0;
        const tolPct = (q.tolerancePercent ?? 1) / 100;
        const margin = Math.max(1e-4, Math.abs(expected) * tolPct);
        const ok = !Number.isNaN(parsed) && Math.abs(parsed - expected) <= margin;
        nextGraded[q.id] = ok;
        if (!ok) allCorrect = false;
      }
    }

    setGraded(nextGraded);
    setSubmitted(true);
    if (allCorrect) {
      onQuizPassed?.();
    }
  };

  return (
    <div className="rounded-xl border border-[#22272B] bg-[#121517] p-4 space-y-4">
      <div className="border-b border-[#22272B] pb-2.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#10B981]">
          MODALITY 05 // AUTO-GRADED CONCEPT &amp; NUMERICAL CHECK (±1% TOL)
        </span>
        <h3 className="text-sm font-semibold text-[#F3F4F6]">{spec.title}</h3>
      </div>

      <div className="space-y-4">
        {spec.questions.map((q, idx) => {
          const isCorrect = graded[q.id];
          return (
            <div
              key={q.id}
              className="rounded-lg border border-[#22272B] bg-[#0B0D0E] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs leading-relaxed text-[#F3F4F6]">
                  <span className="mr-2 font-mono text-[#10B981]">
                    Q{idx + 1}.
                  </span>
                  {q.prompt}
                </p>
                {submitted &&
                  (isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                  ))}
              </div>

              {q.formula && <KatexBlock tex={q.formula} />}

              {q.kind === "numerical" ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={answers[q.id] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Enter numerical answer..."
                    className="w-48 rounded-lg border border-[#22272B] bg-[#121517] px-3 py-1.5 font-mono text-xs text-[#F3F4F6] focus:border-[#10B981] focus:outline-none"
                  />
                  {q.unit && (
                    <span className="font-mono text-xs text-[#6B7280]">
                      {q.unit}
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {q.options?.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                        answers[q.id] === opt.id
                          ? "border-[#10B981]/50 bg-[#10B981]/10 text-[#F3F4F6]"
                          : "border-[#22272B] bg-[#121517] text-[#9CA3AF] hover:text-[#F3F4F6]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={opt.id}
                        checked={answers[q.id] === opt.id}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className="accent-[#10B981]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {submitted && (
                <p className="font-mono text-[11px] text-[#9CA3AF]">
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <Button size="sm" variant="primary" onClick={handleGrade}>
        Verify Mastery &amp; Unlock Next Step
      </Button>
    </div>
  );
}
