import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder";

export default function ArticlesPage() {
  return (
    <SectionPlaceholder
      eyebrow="DEEP DIVES"
      title="Articles"
      description="Long-form engineering notes on Lie theory intuition, quaternion differentiation, IMU preintegration, and real-time Linux tuning."
      tags={["Lie Groups", "PREEMPT_RT", "Factor Graphs"]}
    />
  );
}
