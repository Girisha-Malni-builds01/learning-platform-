import React from "react";
import {
  getSystemDesignSlugs,
  loadSystemDesignContent,
} from "@/lib/contentLoader";
import { SystemDesignReader } from "@/components/system-design/SystemDesignReader";

export function generateStaticParams() {
  return getSystemDesignSlugs().map((topicSlug) => ({ topicSlug }));
}

export default async function SystemDesignTopicPage({
  params,
}: {
  params: Promise<{ topicSlug: string }>;
}) {
  const { topicSlug } = await params;
  const topic = loadSystemDesignContent(topicSlug);

  return <SystemDesignReader topic={topic} />;
}
