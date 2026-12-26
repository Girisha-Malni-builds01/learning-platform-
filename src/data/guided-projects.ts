import { Difficulty } from "./study-plans";

export interface GuidedStep {
  number: string; // "01" .. "07"
  title: string;
  subtitle: string;
  problemSlug: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  isCapstone?: boolean;
}

export interface GuidedProject {
  slug: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  stack: string[];
  steps: GuidedStep[];
  pipelineNodes: string[];
}

const AMCL_STEPS: GuidedStep[] = [
  {
    number: "01",
    title: "Odometry Motion Model",
    subtitle: "Predict robot pose from wheel encoder ticks",
    problemSlug: "amcl-odometry-motion-model",
    difficulty: "Easy",
    estimatedMinutes: 20,
  },
  {
    number: "02",
    title: "2D LiDAR Ray-Casting Likelihood Field",
    subtitle: "Score how well a scan matches the map",
    problemSlug: "amcl-lidar-likelihood-field",
    difficulty: "Medium",
    estimatedMinutes: 25,
  },
  {
    number: "03",
    title: "Particle Initialization & Weighting",
    subtitle: "Compute importance weights across N hypotheses",
    problemSlug: "amcl-particle-weighting",
    difficulty: "Easy",
    estimatedMinutes: 20,
  },
  {
    number: "04",
    title: "Low-Variance Resampling",
    subtitle: "Eliminate unlikely poses without particle deprivation",
    problemSlug: "amcl-low-variance-resampling",
    difficulty: "Medium",
    estimatedMinutes: 25,
  },
  {
    number: "05",
    title: "KLD-Adaptive Particle Count",
    subtitle: "Dynamically scale particles when localized",
    problemSlug: "amcl-kld-adaptive",
    difficulty: "Hard",
    estimatedMinutes: 30,
  },
  {
    number: "06",
    title: "Kidnapped Robot Recovery",
    subtitle: "Inject random hypotheses when tracking fails",
    problemSlug: "amcl-kidnapped-recovery",
    difficulty: "Medium",
    estimatedMinutes: 20,
  },
  {
    number: "07",
    title: "Full AMCL Loop Assembly",
    subtitle: "Connect motion, sensor, and resampling into one node",
    problemSlug: "amcl-full-loop",
    difficulty: "Hard",
    estimatedMinutes: 35,
    isCapstone: true,
  },
];

export const GUIDED_PROJECTS: Record<string, GuidedProject> = {
  "autonomous-lidar-localization": {
    slug: "autonomous-lidar-localization",
    title: "Autonomous Lidar Localization in Cluttered Warehouses",
    subtitle:
      "Build Adaptive Monte Carlo Localization (AMCL) from scratch in Python & NumPy—from differential-drive odometry noise models to KLD-adaptive resampling and kidnapped-robot recovery.",
    difficulty: "Medium",
    stack: ["Python", "NumPy", "ROS 2", "2D LiDAR"],
    steps: AMCL_STEPS,
    pipelineNodes: [
      "Wheel Odom",
      "Particle Cloud (N=500)",
      "LiDAR Scan Match",
      "Estimated Pose (x, y, θ)",
    ],
  },
  "mobile-autonomy": {
    slug: "mobile-autonomy",
    title: "Autonomous Lidar Localization in Cluttered Warehouses",
    subtitle:
      "Build Adaptive Monte Carlo Localization (AMCL) from scratch in Python & NumPy—from differential-drive odometry noise models to KLD-adaptive resampling and kidnapped-robot recovery.",
    difficulty: "Medium",
    stack: ["Python", "NumPy", "ROS 2", "2D LiDAR"],
    steps: AMCL_STEPS,
    pipelineNodes: [
      "Wheel Odom",
      "Particle Cloud (N=500)",
      "LiDAR Scan Match",
      "Estimated Pose (x, y, θ)",
    ],
  },
};

export function getGuidedProject(slug: string): GuidedProject {
  if (GUIDED_PROJECTS[slug]) {
    return GUIDED_PROJECTS[slug];
  }
  const formattedTitle = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return {
    ...GUIDED_PROJECTS["autonomous-lidar-localization"],
    slug,
    title: `${formattedTitle} — Autonomous Lidar Localization`,
  };
}
