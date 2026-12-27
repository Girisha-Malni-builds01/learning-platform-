"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Lock, Unlock } from "lucide-react";
import { LessonModule } from "@/types/curriculum";
import { markProblemSolved } from "@/lib/progress";
import { MathBlock } from "@/components/ui/Math";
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
      <div className="flex flex-col gap-4 border-b border-[#E2E5EC] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-[#2563EB]">
              {lesson.moduleCode}
            </span>
            <MonoTag>{lesson.track}</MonoTag>
            <DifficultyBadge difficulty={lesson.difficulty} />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {lesson.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[#475569]">
            {lesson.summary}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {nextUnlocked ? (
            <motion.span
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1.5 font-mono text-xs font-medium text-[#059669]"
            >
              <Unlock className="h-3.5 w-3.5" />
              Next Step Unlocked
            </motion.span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs text-[#64748B]">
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

      {/* KaTeX Governing Equations */}
      {lesson.equations && lesson.equations.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {lesson.equations.map((eq) => (
            <MathBlock key={eq.label} label={eq.label} tex={eq.tex} className="my-0" />
          ))}
        </div>
      )}

      <TechnicalSketch spec={lesson.sketch} type={lesson.sketch.type} />
      <ConceptSimulation spec={lesson.simulation} />
      <CodingLab
        spec={lesson.codingLab}
        onPassedAll={() => handleUnlock("coding")}
      />
      <ArchitectureBuilder spec={lesson.architecture} />
      <NumericalQuiz
        spec={lesson.quiz}
        onQuizPassed={() => handleUnlock("quiz")}
      />

      {nextUnlocked && (
        <div className="flex items-center justify-between rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-4 text-sm text-[#0F172A]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-[#059669]" />
            <span>
              Module verified and recorded in your offline-first progress store.
            </span>
          </div>
          {lesson.nextLessonSlug && (
            <Link href={`/lessons/${lesson.nextLessonSlug}`}>
              <Button size="sm" variant="emerald">
                Continue →
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
