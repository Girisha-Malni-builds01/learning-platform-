"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RedirectProblemsToProjects() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/projects");
  }, [router]);

  return (
    <div className="flex h-48 items-center justify-center font-mono text-xs text-[#475569]">
      Redirecting to Guided Projects...
    </div>
  );
}
