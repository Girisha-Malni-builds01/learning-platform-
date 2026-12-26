import React from "react";
import { getSystemDesignTopic } from "@/data/system-design";
import { SystemDesignReader } from "@/components/system-design/SystemDesignReader";

export default function SystemDesignPage() {
  const topic = getSystemDesignTopic("what-is-robotics-system-design");
  return <SystemDesignReader topic={topic} />;
}
