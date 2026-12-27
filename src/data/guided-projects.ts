import { Difficulty } from "./study-plans";

export interface GuidedStep {
  number: string; // "01" .. "07"
  title: string;
  subtitle: string;
  problemSlug: string;
  lessonSlug?: string;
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
  "warehouse-logistics-2d": {
    slug: "warehouse-logistics-2d",
    title: "Project 1: 2D Omnidirectional Warehouse Logistics Robot",
    subtitle:
      "Operate an omnidirectional 3-wheel robot in a 100m × 50m facility: bivariate Gaussian uncertainty, omni-drive Jacobians, RFID/proximity likelihoods, Markov vs. MCL, and Value Iteration.",
    difficulty: "Medium",
    stack: ["Python", "NumPy", "Probabilistic Robotics", "Value Iteration"],
    steps: [
      { number: "01", title: "1.1 Continuous State & Bivariate Gaussian Uncertainty", subtitle: "100m × 50m grid vs N=500 particles & quadratic energy E(x)", problemSlug: "so3-rodrigues-rotation", lessonSlug: "warehouse-gaussian-uncertainty", difficulty: "Easy", estimatedMinutes: 25 },
      { number: "02", title: "1.2 3-Wheel Omni-Drive Kinematics & Jacobian", subtitle: "Decompose (vx, vy) into u_parallel and u_perp (R=0.50m, r=0.20m)", problemSlug: "so3-rodrigues-rotation", lessonSlug: "omni-drive-kinematics", difficulty: "Medium", estimatedMinutes: 25 },
      { number: "03", title: "1.3 Sensor Likelihood Models (Proximity SDF & RFID)", subtitle: "4 shelf blocks, 8 corner RFID beacons (max_range=8m)", problemSlug: "so3-rodrigues-rotation", lessonSlug: "sensor-likelihood-rfid", difficulty: "Medium", estimatedMinutes: 25 },
      { number: "04", title: "1.4 Markov Localization vs. Monte Carlo (MCL)", subtitle: "Two-phase Bayes filter vs 500-particle MCL along 14-step aisle", problemSlug: "so3-rodrigues-rotation", lessonSlug: "markov-vs-mcl", difficulty: "Hard", estimatedMinutes: 30 },
      { number: "05", title: "1.5 2D Value Iteration & Factor-Graph Smoothing", subtitle: "Bellman backup (γ=0.975) + normal equations X* = (AᵀA)⁻¹Aᵀb", problemSlug: "so3-rodrigues-rotation", lessonSlug: "value-iteration-smoothing", difficulty: "Hard", estimatedMinutes: 35, isCapstone: true },
    ],
    pipelineNodes: [
      "Proximity + RFID",
      "Particle Filter (N=500)",
      "Value Policy (γ=0.975)",
      "Omni-Jacobian [ω₁, ω₂, ω₃]",
    ],
  },
  "differential-drive-vision": {
    slug: "differential-drive-vision",
    title: "Project 2: Differential-Drive Mobile Robot & Stereo Vision",
    subtitle:
      "Master configuration space Q = R² × [0, 2π), DDR kinematics (L=0.5m, r=0.1m), pinhole/stereo triangulation, Sobel 2D convolutions, RRT planning, and differentiable LineGrid.",
    difficulty: "Medium",
    stack: ["Python", "NumPy", "Stereo Vision", "RRT"],
    steps: [
      { number: "01", title: "2.1 Configuration Space & DDR Kinematics", subtitle: "World vs body frame offsets [x ± (L/2)sinθ, y ∓ (L/2)cosθ]", problemSlug: "so3-rodrigues-rotation", lessonSlug: "ddr-configuration-kinematics", difficulty: "Easy", estimatedMinutes: 20 },
      { number: "02", title: "2.2 Pinhole Projection & Stereo Triangulation", subtitle: "f=1160px, 720×540 sensor, HFOV & stereo depth Z = Bf/d", problemSlug: "so3-rodrigues-rotation", lessonSlug: "pinhole-stereo-triangulation", difficulty: "Medium", estimatedMinutes: 25 },
      { number: "03", title: "2.3 Spatial Image Gradients (Sobel) & Conv2D", subtitle: "Zero-padded 2D convolution & gradient magnitude sqrt(Iu²+Iv²)", problemSlug: "so3-rodrigues-rotation", lessonSlug: "sobel-conv2d-scratch", difficulty: "Medium", estimatedMinutes: 25 },
      { number: "04", title: "2.4 RRT C-Space Planning & LineGrid Learning", subtitle: "RRT collision checking + MSE gradient descent on 1D LineGrid", problemSlug: "so3-rodrigues-rotation", lessonSlug: "rrt-and-linegrid", difficulty: "Hard", estimatedMinutes: 30, isCapstone: true },
    ],
    pipelineNodes: [
      "Stereo Pair (720×540)",
      "Sobel + Triangulation",
      "RRT C-Space Planner",
      "DDR Wheel Rates (φ̇_L, φ̇_R)",
    ],
  },
  "autonomous-vehicle-stack": {
    slug: "autonomous-vehicle-stack",
    title: "Project 3: Autonomous Vehicle — SE(2), LiDAR ICP, PoseSLAM & Quintic Trajectories",
    subtitle:
      "Implement planar Lie groups SE(2) & Ackermann kinematics, 200-ray LiDAR ray-plane SVD ICP, Gauss-Newton PoseSLAM loop closure, and Frenet quintic lane changes.",
    difficulty: "Hard",
    stack: ["Python", "NumPy", "SE(2)", "ICP", "PoseSLAM", "Frenet"],
    steps: [
      { number: "01", title: "3.1 Planar Lie Groups SO(2), SE(2) & Ackermann", subtitle: "Homogeneous composition, inverse, and bicycle kinematics", problemSlug: "so3-rodrigues-rotation", lessonSlug: "se2-ackermann-kinematics", difficulty: "Easy", estimatedMinutes: 20 },
      { number: "02", title: "3.2 2D LiDAR Ray-Plane & SVD ICP", subtitle: "200-ray 200° FOV corridor scanner + Procrustes R = UVᵀ", problemSlug: "so3-rodrigues-rotation", lessonSlug: "lidar-ray-icp-svd", difficulty: "Medium", estimatedMinutes: 30 },
      { number: "03", title: "3.3 Nonlinear PoseSLAM & Loop Closure", subtitle: "Gauss-Newton SE(2) pose-graph optimization (T_5 -> T_2)", problemSlug: "so3-rodrigues-rotation", lessonSlug: "nonlinear-poseslam", difficulty: "Hard", estimatedMinutes: 30 },
      { number: "04", title: "3.4 Frenet Quintic Lane-Change Trajectories", subtitle: "Solve 6×6 boundary system minimizing integrated lateral jerk", problemSlug: "so3-rodrigues-rotation", lessonSlug: "frenet-quintic-trajectories", difficulty: "Hard", estimatedMinutes: 35, isCapstone: true },
    ],
    pipelineNodes: [
      "200-Ray 200° LiDAR",
      "SVD ICP + PoseSLAM",
      "Frenet Quintic Opt",
      "Ackermann Steer (φ, v)",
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
