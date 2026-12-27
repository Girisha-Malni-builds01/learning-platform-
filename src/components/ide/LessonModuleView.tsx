"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Unlock } from "lucide-react";
import { LessonModule } from "@/types/curriculum";
import { markProblemSolved } from "@/lib/progress";
import { Button, DifficultyBadge, MonoTag } from "@/components/ui/DesignPrimitives";
import { TechnicalSketch } from "./TechnicalSketch";
import { ConceptSimulation } from "./ConceptSimulation";
import { CodingLab } from "./CodingLab";
import { ArchitectureBuilder } from "./ArchitectureBuilder";
import { NumericalQuiz } from "./NumericalQuiz";

export function LessonModuleView({ lesson }: { lesson: LessonModule }) {
  const [codingPassed, setCodingPassed] = useState(false);
  const [quizPassed, setQuizPassed] = useState(false);

  const nextUnlocked = codingPassed || quizPassed;

  const handleUnlock = (source: "coding" | "quiz") => {
    if (source === "coding") setCodingPassed(true);
    if (source === "quiz") setQuizPassed(true);
    markProblemSolved(lesson.slug);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#22272B] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-[#06B6D4]">
              {lesson.moduleCode}
            </span>
            <MonoTag>{lesson.track}</MonoTag>
            <DifficultyBadge difficulty={lesson.difficulty} />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
            {lesson.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[#9CA3AF]">
            {lesson.summary}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {nextUnlocked ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981]/35 bg-[#10B981]/10 px-3 py-1.5 font-mono text-xs text-[#10B981]">
              <Unlock className="h-3.5 w-3.5" />
              Next Step Unlocked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#22272B] bg-[#121517] px-3 py-1.5 font-mono text-xs text-[#9CA3AF]">
              <Lock className="h-3.5 w-3.5" />
              Pass Coding Lab or Quiz to Unlock
            </span>
          )}

          {lesson.nextLessonSlug && (
            <Link
              href={`/lessons/${lesson.nextLessonSlug}`}
              className={nextUnlocked ? "" : "pointer-events-none opacity-45"}
            >
              <Button size="sm" variant="primary">
                <span>Next Module</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Modality 1: Technical CAD Sketch */}
      <TechnicalSketch spec={lesson.sketch} type={lesson.sketch.type} />

      {/* Modality 2: Interactive 60 FPS Parameter Simulation */}
      <ConceptSimulation spec={lesson.simulation} />

      {/* Modality 3: In-Browser Pyodide Coding Lab */}
      <CodingLab
        spec={lesson.codingLab}
        onPassedAll={() => handleUnlock("coding")}
      />

      {/* Modality 4: System Architecture Design Canvas */}
      <ArchitectureBuilder spec={lesson.architecture} />

      {/* Modality 5: Auto-Graded Numerical & Concept Quiz */}
      <NumericalQuiz
        spec={lesson.quiz}
        onQuizPassed={() => handleUnlock("quiz")}
      />

      {nextUnlocked && (
        <div className="flex items-center justify-between rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-5 py-4 text-sm text-[#F3F4F6]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
            <span>
              Module verified and recorded in your offline-first progress store.
            </span>
          </div>
          {lesson.nextLessonSlug && (
            <Link href={`/lessons/${lesson.nextLessonSlug}`}>
              <Button size="sm" variant="primary">
                Continue →
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
