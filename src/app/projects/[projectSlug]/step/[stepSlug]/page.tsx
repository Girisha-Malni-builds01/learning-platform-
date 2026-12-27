import React from "react";
import { LESSON_MODULES, getLessonBySlug } from "@/data/lessons";
import { getProjectSlugs } from "@/lib/contentLoader";
import { LessonModuleView } from "@/components/ide/LessonModuleView";

export function generateStaticParams() {
  const projectSlugs = getProjectSlugs();
  const params: { projectSlug: string; stepSlug: string }[] = [];
  for (const projectSlug of projectSlugs) {
    for (const lesson of LESSON_MODULES) {
      params.push({ projectSlug, stepSlug: lesson.slug });
    }
  }
  return params;
}

export default async function ProjectStepPage({
  params,
}: {
  params: Promise<{ projectSlug: string; stepSlug: string }>;
}) {
  const { stepSlug } = await params;
  const lesson = getLessonBySlug(stepSlug);

  return <LessonModuleView lesson={lesson} />;
}
