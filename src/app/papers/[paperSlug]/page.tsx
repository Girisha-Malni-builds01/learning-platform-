import React from "react";
import { getPaperSlugs, loadPaperContent } from "@/lib/contentLoader";
import { ResearchPaperHub } from "@/components/papers/ResearchPaperHub";

export function generateStaticParams() {
  return getPaperSlugs().map((paperSlug) => ({ paperSlug }));
}

export default async function PaperSlugPage({
  params,
}: {
  params: Promise<{ paperSlug: string }>;
}) {
  const { paperSlug } = await params;
  const paper = loadPaperContent(paperSlug);

  return <ResearchPaperHub paper={paper} />;
}
