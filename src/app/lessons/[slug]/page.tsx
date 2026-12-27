import React from "react";
import { LESSON_MODULES, getLessonBySlug } from "@/data/lessons";
import { LessonModuleView } from "@/components/ide/LessonModuleView";

export function generateStaticParams() {
  return LESSON_MODULES.map((l) => ({ slug: l.slug }));
}

export default async function LessonSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  return <LessonModuleView lesson={lesson} />;
}
