import React from "react";
import { loadLabContent } from "@/lib/contentLoader";
import { Ros2LabWorkspace } from "@/components/labs/Ros2LabWorkspace";

export default function LabsPage() {
  const lab = loadLabContent("go-chase-it-ros2");
  return <Ros2LabWorkspace lab={lab} />;
}
