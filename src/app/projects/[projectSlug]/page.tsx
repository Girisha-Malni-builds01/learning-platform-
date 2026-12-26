import React from "react";
import { getProjectSlugs, loadProjectContent } from "@/lib/contentLoader";
import { GuidedProjectView } from "@/components/projects/GuidedProjectView";

export function generateStaticParams() {
  return getProjectSlugs().map((projectSlug) => ({ projectSlug }));
}

export default async function GuidedProjectPage({
  params,
}: {
  params: Promise<{ projectSlug: string }>;
}) {
  const { projectSlug } = await params;
  const project = loadProjectContent(projectSlug);

  return <GuidedProjectView project={project} />;
}
