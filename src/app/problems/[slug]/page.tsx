import React from "react";
import { getProblemSlugs, loadProblemContent } from "@/lib/contentLoader";
import { ProblemWorkspace } from "@/components/problems/ProblemWorkspace";

export function generateStaticParams() {
  return getProblemSlugs().map((slug) => ({ slug }));
}

export default async function ProblemSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = loadProblemContent(slug);

  return <ProblemWorkspace problem={problem} />;
}
