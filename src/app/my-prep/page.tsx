import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder";

export default function MyPrepPage() {
  return (
    <SectionPlaceholder
      eyebrow="PERSONAL WORKSPACE"
      title="My Prep"
      description="Track your robotics math mastery, active project steps, and daily problem streaks in one place."
      tags={["29/115 Math", "04/10 Mobile Autonomy", "7d Streak"]}
    />
  );
}
