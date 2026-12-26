export type Difficulty = "Easy" | "Medium" | "Hard";

export interface SampleProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  step: string;
  completed?: boolean;
  runtime?: string;
}

export interface StudyTrack {
  slug: string;
  title: string;
  subtitle: string;
  category: "math" | "specialization";
  problemCount: number;
  completedCount: number;
  estimatedHours: number;
  difficulty: Difficulty;
  iconKey:
    | "spatial-algebra"
    | "probability-filtering"
    | "calculus-dynamics"
    | "numerical-optimization"
    | "kinematics"
    | "state-estimation"
    | "slam"
    | "motion-planning"
    | "robot-learning";
  tags: string[];
  description: string;
  sampleProblems: SampleProblem[];
}

export interface ProjectTrack {
  slug: string;
  title: string;
  subtitle: string;
  projectCount: number;
  activeStep: string;
  progressPercent: number;
  difficulty: Difficulty;
  stack: string[];
  ctaLabel: "Start project" | "Assemble and train" | "Resume project";
  iconKey:
    | "manipulator-control"
    | "mobile-autonomy"
    | "perception-3d"
    | "quadruped-rl"
    | "ros2-gazebo"
    | "sim-to-real";
  description: string;
  deliverables: string[];
}

export const ROBOTICS_MATH_TRACKS: StudyTrack[] = [
  {
    slug: "spatial-linear-algebra",
    title: "Spatial Linear Algebra",
    subtitle: "Transforms, Lie Groups & Quaternions • 30 problems",
    category: "math",
    problemCount: 30,
    completedCount: 12,
    estimatedHours: 14,
    difficulty: "Easy",
    iconKey: "spatial-algebra",
    tags: ["SO(3)", "SE(3)", "Quaternions", "SVD"],
    description:
      "Master 3D rigid-body transformations, exponential/logarithmic maps on Lie groups, quaternion slerp, and adjoint representations used across every robotics stack.",
    sampleProblems: [
      { id: "sla-01", title: "Rodrigues' Rotation Formula", difficulty: "Easy", step: "01/30", completed: true },
      { id: "sla-02", title: "SE(3) Homogeneous Inverse & Adjoint", difficulty: "Medium", step: "02/30", completed: true },
      { id: "sla-03", title: "Quaternion to Axis-Angle Singularity", difficulty: "Medium", step: "03/30", completed: false },
      { id: "sla-04", title: "Kabsch Algorithm via SVD Alignment", difficulty: "Hard", step: "04/30", completed: false },
    ],
  },
  {
    slug: "probability-and-filtering",
    title: "Probability & Filtering",
    subtitle: "Gaussian Uncertainty & Bayes • 30 problems",
    category: "math",
    problemCount: 30,
    completedCount: 8,
    estimatedHours: 16,
    difficulty: "Medium",
    iconKey: "probability-filtering",
    tags: ["Bayes Filter", "EKF", "UKF", "Covariance"],
    description:
      "Build intuition for multivariate Gaussians, uncertainty propagation through nonlinear transforms, Kalman gain derivations, and sigma-point filtering.",
    sampleProblems: [
      { id: "pf-01", title: "Multivariate Gaussian Conditioning", difficulty: "Easy", step: "01/30", completed: true },
      { id: "pf-02", title: "1D Linear Kalman Filter Update", difficulty: "Easy", step: "02/30", completed: true },
      { id: "pf-03", title: "Unscented Transform Sigma Points", difficulty: "Medium", step: "03/30", completed: false },
      { id: "pf-04", title: "Sequential Importance Resampling", difficulty: "Hard", step: "04/30", completed: false },
    ],
  },
  {
    slug: "calculus-and-dynamics",
    title: "Calculus & Dynamics",
    subtitle: "Jacobians, Lagrangians & Derivatives • 30 problems",
    category: "math",
    problemCount: 30,
    completedCount: 5,
    estimatedHours: 18,
    difficulty: "Medium",
    iconKey: "calculus-dynamics",
    tags: ["Jacobians", "Euler-Lagrange", "RNEA", "Twists"],
    description:
      "Derive geometric and analytical Jacobians, spatial velocity twists, manipulator inertia matrices, and recursive Newton-Euler dynamics equations.",
    sampleProblems: [
      { id: "cd-01", title: "2-Link Planar Analytical Jacobian", difficulty: "Easy", step: "01/30", completed: true },
      { id: "cd-02", title: "Euler-Lagrange Manipulator Matrix", difficulty: "Medium", step: "02/30", completed: false },
      { id: "cd-03", title: "Coriolis & Centrifugal Christoffel Terms", difficulty: "Medium", step: "03/30", completed: false },
      { id: "cd-04", title: "Recursive Newton-Euler Forward Pass", difficulty: "Hard", step: "04/30", completed: false },
    ],
  },
  {
    slug: "numerical-optimization",
    title: "Numerical Optimization",
    subtitle: "Nonlinear Least Squares & QP • 25 problems",
    category: "math",
    problemCount: 25,
    completedCount: 4,
    estimatedHours: 15,
    difficulty: "Hard",
    iconKey: "numerical-optimization",
    tags: ["Gauss-Newton", "LM", "QP", "iLQR"],
    description:
      "Implement Gauss-Newton, Levenberg-Marquardt, sparse Cholesky solvers, quadratic programming for MPC, and on-manifold optimization.",
    sampleProblems: [
      { id: "no-01", title: "Gauss-Newton Nonlinear Least Squares", difficulty: "Medium", step: "01/25", completed: true },
      { id: "no-02", title: "Levenberg-Marquardt Damping Schedule", difficulty: "Medium", step: "02/25", completed: false },
      { id: "no-03", title: "Active-Set Quadratic Program Solver", difficulty: "Hard", step: "03/25", completed: false },
      { id: "no-04", title: "On-Manifold SO(3) Pose Averaging", difficulty: "Hard", step: "04/25", completed: false },
    ],
  },
];

export const SPECIALIZATION_TRACKS: StudyTrack[] = [
  {
    slug: "cracking-kinematics",
    title: "Cracking Kinematics",
    subtitle: "DH Parameters, Screw Theory & IK • 24 problems",
    category: "specialization",
    problemCount: 24,
    completedCount: 9,
    estimatedHours: 12,
    difficulty: "Easy",
    iconKey: "kinematics",
    tags: ["FK/IK", "PoE", "Damped Least Squares"],
    description:
      "Solve forward and inverse kinematics using Product of Exponentials, handle kinematic singularities cleanly, and build damped least-squares IK solvers.",
    sampleProblems: [
      { id: "ck-01", title: "Product of Exponentials Forward Kinematics", difficulty: "Easy", step: "01/24", completed: true },
      { id: "ck-02", title: "Damped Least Squares IK (Levenberg)", difficulty: "Medium", step: "02/24", completed: true },
      { id: "ck-03", title: "Null-Space Redundancy Resolution", difficulty: "Hard", step: "03/24", completed: false },
    ],
  },
  {
    slug: "cracking-state-estimation",
    title: "Cracking State Estimation",
    subtitle: "IMU Preintegration, ES-EKF & Factor Graphs • 28 problems",
    category: "specialization",
    problemCount: 28,
    completedCount: 6,
    estimatedHours: 16,
    difficulty: "Medium",
    iconKey: "state-estimation",
    tags: ["ES-EKF", "IMU", "Sensor Fusion"],
    description:
      "Fuse high-rate IMU measurements with wheel odometry, GPS, and visual features using Error-State Extended Kalman Filters and factor graphs.",
    sampleProblems: [
      { id: "cse-01", title: "Error-State EKF Quaternion Injection", difficulty: "Medium", step: "01/28", completed: true },
      { id: "cse-02", title: "IMU Bias Random Walk Propagation", difficulty: "Medium", step: "02/28", completed: false },
      { id: "cse-03", title: "Manifold IMU Preintegration Factor", difficulty: "Hard", step: "03/28", completed: false },
    ],
  },
  {
    slug: "cracking-slam",
    title: "Cracking SLAM",
    subtitle: "ICP, Visual Odometry & Bundle Adjustment • 32 problems",
    category: "specialization",
    problemCount: 32,
    completedCount: 4,
    estimatedHours: 22,
    difficulty: "Hard",
    iconKey: "slam",
    tags: ["ICP", "Bundle Adjustment", "Loop Closure"],
    description:
      "Implement point-to-plane ICP, epipolar geometry, PnP RANSAC, Schur-complement bundle adjustment, and pose-graph loop closure.",
    sampleProblems: [
      { id: "slam-01", title: "Point-to-Plane ICP Linearization", difficulty: "Medium", step: "01/32", completed: true },
      { id: "slam-02", title: "Essential Matrix 8-Point RANSAC", difficulty: "Medium", step: "02/32", completed: false },
      { id: "slam-03", title: "Schur Complement Bundle Adjustment", difficulty: "Hard", step: "03/32", completed: false },
    ],
  },
  {
    slug: "cracking-motion-planning",
    title: "Cracking Motion Planning",
    subtitle: "RRT*, Hybrid A*, CHOMP & MPC • 26 problems",
    category: "specialization",
    problemCount: 26,
    completedCount: 7,
    estimatedHours: 16,
    difficulty: "Medium",
    iconKey: "motion-planning",
    tags: ["RRT*", "Hybrid A*", "MPC", "SDF"],
    description:
      "Design kinodynamic sampling-based planners, signed-distance-field trajectory optimizers, and receding-horizon Model Predictive Controllers.",
    sampleProblems: [
      { id: "mp-01", title: "Reeds-Shepp Hybrid A* Heuristic", difficulty: "Medium", step: "01/26", completed: true },
      { id: "mp-02", title: "Informed RRT* Ellipsoid Sampling", difficulty: "Medium", step: "02/26", completed: false },
      { id: "mp-03", title: "Linearized Cart-Pole MPC Horizon", difficulty: "Hard", step: "03/26", completed: false },
    ],
  },
  {
    slug: "cracking-robot-learning",
    title: "Cracking Robot Learning",
    subtitle: "PPO Locomotion, Diffusion Policy & Sim2Real • 22 problems",
    category: "specialization",
    problemCount: 22,
    completedCount: 3,
    estimatedHours: 18,
    difficulty: "Hard",
    iconKey: "robot-learning",
    tags: ["PPO", "Diffusion Policy", "RL", "Sim2Real"],
    description:
      "Train continuous-control policies with PPO, implement action-chunking diffusion policies for manipulation, and bridge the sim-to-real gap.",
    sampleProblems: [
      { id: "rl-01", title: "GAE Advantage Estimation Vectorized", difficulty: "Easy", step: "01/22", completed: true },
      { id: "rl-02", title: "Asymmetric Actor-Critic Privileged Obs", difficulty: "Medium", step: "02/22", completed: false },
      { id: "rl-03", title: "DDIM Action-Chunking Denoising Step", difficulty: "Hard", step: "03/22", completed: false },
    ],
  },
];

export const PROJECT_TRACKS: ProjectTrack[] = [
  {
    slug: "manipulator-control",
    title: "Manipulator Control",
    subtitle: "6-DOF IK, Computed Torque & Operational Space • 8 projects",
    projectCount: 8,
    activeStep: "02/08",
    progressPercent: 25,
    difficulty: "Medium",
    stack: ["C++20", "Pinocchio", "ROS 2"],
    ctaLabel: "Resume project",
    iconKey: "manipulator-control",
    description:
      "Build a full-stack 6-DOF manipulator controller from scratch—starting with URDF parsing and RNEA gravity compensation up to impedance control.",
    deliverables: [
      "Parse UR5e URDF & compute forward kinematics",
      "Implement damped least-squares Cartesian IK",
      "Tune computed-torque & operational space controllers",
    ],
  },
  {
    slug: "mobile-autonomy",
    title: "Mobile Autonomy",
    subtitle: "Odometry, Pure Pursuit, DWA & Nav2 Stack • 10 projects",
    projectCount: 10,
    activeStep: "04/10",
    progressPercent: 40,
    difficulty: "Easy",
    stack: ["Python", "ROS 2", "Gazebo"],
    ctaLabel: "Resume project",
    iconKey: "mobile-autonomy",
    description:
      "Architect an autonomous differential-drive navigation stack with wheel-IMU EKF localization, costmap inflation, and dynamic window local planning.",
    deliverables: [
      "2D occupancy grid & Bresenham raycasting",
      "Pure Pursuit & Stanley path tracking",
      "Dynamic Window Approach (DWA) obstacle avoidance",
    ],
  },
  {
    slug: "3d-perception-point-clouds",
    title: "3D Perception & Point Clouds",
    subtitle: "LiDAR Segmentation, Voxel Grid & ICP • 7 projects",
    projectCount: 7,
    activeStep: "01/07",
    progressPercent: 14,
    difficulty: "Medium",
    stack: ["C++20", "PCL", "CUDA"],
    ctaLabel: "Start project",
    iconKey: "perception-3d",
    description:
      "Process raw 64-beam LiDAR scans in real time with voxel downsampling, RANSAC ground plane removal, Euclidean clustering, and ICP registration.",
    deliverables: [
      "Fast voxel grid & KD-Tree spatial indexing",
      "RANSAC ground plane & DBSCAN object clustering",
      "Multi-frame LiDAR odometry via Point-to-Plane ICP",
    ],
  },
  {
    slug: "quadruped-rl",
    title: "Quadruped RL",
    subtitle: "Unitree Go2 Locomotion & Domain Randomization • 6 projects",
    projectCount: 6,
    activeStep: "01/06",
    progressPercent: 16,
    difficulty: "Hard",
    stack: ["PyTorch", "Isaac Lab", "PPO"],
    ctaLabel: "Assemble and train",
    iconKey: "quadruped-rl",
    description:
      "Train a blind and perceptive quadruped locomotion policy across 4,096 parallel environments with terrain curricula and actuator latency modeling.",
    deliverables: [
      "Configure 4,096 parallel Isaac Lab environments",
      "Design velocity-tracking & gait-smoothness rewards",
      "Export TorchScript policy & validate in MuJoCo",
    ],
  },
  {
    slug: "ros2-gazebo-systems",
    title: "ROS 2 & Gazebo Systems",
    subtitle: "ros2_control, DDS QoS & Hardware Interfaces • 9 projects",
    projectCount: 9,
    activeStep: "03/09",
    progressPercent: 33,
    difficulty: "Easy",
    stack: ["ROS 2 Jazzy", "Gazebo", "C++20"],
    ctaLabel: "Resume project",
    iconKey: "ros2-gazebo",
    description:
      "Master production ROS 2 engineering: custom lifecycle nodes, deterministic real-time `ros2_control` loops, TF2 trees, and Gazebo Harmonic plugins.",
    deliverables: [
      "Author custom ros2_control hardware_interface",
      "Profile DDS QoS & intra-process zero-copy IPC",
      "Build modular launch & Gazebo bridge pipelines",
    ],
  },
  {
    slug: "sim-to-real-engineering",
    title: "Sim-to-Real Engineering",
    subtitle: "SysID, Latency Compensation & Deployment • 5 projects",
    projectCount: 5,
    activeStep: "01/05",
    progressPercent: 20,
    difficulty: "Hard",
    stack: ["C++20", "ONNX", "CAN-FD"],
    ctaLabel: "Assemble and train",
    iconKey: "sim-to-real",
    description:
      "Bridge simulation and physical hardware through motor torque-speed SysID, friction identification, state-delay buffers, and safety watchdogs.",
    deliverables: [
      "Estimate motor damping & rotor inertia from logs",
      "Implement 500Hz C++ ONNX Runtime inference loop",
      "Design torque-limit & fall-detection safety supervisor",
    ],
  },
];
