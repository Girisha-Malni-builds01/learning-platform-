import React from "react";
import { getPaperBySlug } from "@/data/papers";
import { ResearchPaperHub } from "@/components/papers/ResearchPaperHub";

export default function ResearchPapersPage() {
  const paper = getPaperBySlug("diffusion-policy");
  return <ResearchPaperHub paper={paper} />;
}
