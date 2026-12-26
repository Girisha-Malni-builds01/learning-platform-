import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder";

export default function ChangelogPage() {
  return (
    <SectionPlaceholder
      eyebrow="RELEASE NOTES"
      title="Changelog"
      description="v0.1.0 — Launched the Iyaara obsidian design system, collapsible navigation shell, Robotics Math tracks, Specializations, and Projects Grid."
      tags={["v0.1.0", "Next.js 15", "Tailwind v4"]}
    />
  );
}
