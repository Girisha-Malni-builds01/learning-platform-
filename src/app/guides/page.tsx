import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder";

export default function GuidesPage() {
  return (
    <SectionPlaceholder
      eyebrow="DOCUMENTATION"
      title="Guides"
      description="Setup guides for local ROS 2 Docker devcontainers, hardware-in-the-loop CAN-FD bridges, and robotics interview preparation."
      tags={["Devcontainers", "Interview Prep", "CAN-FD"]}
    />
  );
}
