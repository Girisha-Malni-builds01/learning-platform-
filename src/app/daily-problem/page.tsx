import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder";

export default function DailyProblemPage() {
  return (
    <SectionPlaceholder
      eyebrow="DAILY CHALLENGE • 01/01"
      title="Daily Problem"
      description="Today's challenge: Implement an on-manifold SO(3) Gauss-Newton rotation averaging step with numerical Jacobian verification."
      tags={["Medium", "SO(3)", "Gauss-Newton", "Python / Eigen"]}
    />
  );
}
