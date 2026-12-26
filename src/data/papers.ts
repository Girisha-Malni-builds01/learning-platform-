import { Difficulty } from "./study-plans";

export type PaperCategory =
  | "SLAM & 3D VISION"
  | "CONTROL & PLANNING"
  | "EMBODIED AI & POLICY LEARNING";

export type ArchRole =
  | "Vision"
  | "Conditioning"
  | "U-Net"
  | "Scheduler"
  | "Action Output";

export interface PaperStep {
  stepNumber: number; // 1..8
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  problemSlug: string;
  archRole: ArchRole;
}

export interface ArchBlock {
  id: string;
  label: string;
  sublabel: string;
  role: ArchRole;
  linkedSteps: number[]; // stepNumbers in center column
}

export interface ResearchPaper {
  slug: string;
  shortTitle: string;
  fullTitle: string;
  category: PaperCategory;
  categoryLabel: string;
  year: number;
  authors: string;
  venue: string;
  steps: PaperStep[];
  archBlocks: ArchBlock[]; // ordered bottom-to-top visually
}

const DIFFUSION_POLICY_STEPS: PaperStep[] = [
  {
    stepNumber: 1,
    title: "Visual Observation Encoder",
    subtitle: "ResNet + SpatialSoftmax keypoint extractor",
    difficulty: "Easy",
    problemSlug: "paper-spatial-softmax",
    archRole: "Vision",
  },
  {
    stepNumber: 2,
    title: "Sinusoidal Diffusion Timestep Embedding",
    subtitle: "Encode denoising step k",
    difficulty: "Easy",
    problemSlug: "paper-sinusoidal-embedding",
    archRole: "Conditioning",
  },
  {
    stepNumber: 3,
    title: "1D Temporal U-Net Block",
    subtitle: "FiLM conditioning with observation features",
    difficulty: "Medium",
    problemSlug: "paper-film-conditioning",
    archRole: "U-Net",
  },
  {
    stepNumber: 4,
    title: "DDPM Forward Noise Scheduler",
    subtitle: "Cosine beta schedule & forward diffusion",
    difficulty: "Medium",
    problemSlug: "paper-ddpm-forward",
    archRole: "Scheduler",
  },
  {
    stepNumber: 5,
    title: "DDPM Reverse Denoising Step",
    subtitle: "Iterative noise prediction from K to 0",
    difficulty: "Hard",
    problemSlug: "paper-ddpm-reverse",
    archRole: "Scheduler",
  },
  {
    stepNumber: 6,
    title: "Receding-Horizon Action Chunking",
    subtitle: "Execute T_a steps from T_p horizon",
    difficulty: "Medium",
    problemSlug: "paper-action-chunking",
    archRole: "Action Output",
  },
  {
    stepNumber: 7,
    title: "DDIM Fast Inference Sampler",
    subtitle: "Accelerate denoising for real-time 10Hz control",
    difficulty: "Hard",
    problemSlug: "paper-ddim-sampler",
    archRole: "Scheduler",
  },
  {
    stepNumber: 8,
    title: "Closed-Loop Push-T Policy Rollout",
    subtitle: "Assemble full policy in MuJoCo WASM",
    difficulty: "Medium",
    problemSlug: "paper-pusht-rollout",
    archRole: "Action Output",
  },
];

const DIFFUSION_ARCH_BLOCKS: ArchBlock[] = [
  // Ordered top-to-bottom in code, or bottom-to-top in diagram (we will render bottom-to-top!)
  {
    id: "rgb-prop",
    label: "RGB Image + Proprioception",
    sublabel: "O_t ∈ R^(T_o × H × W × 3)",
    role: "Vision",
    linkedSteps: [1],
  },
  {
    id: "vision-enc",
    label: "Vision Encoder",
    sublabel: "ResNet-18 + SpatialSoftmax",
    role: "Vision",
    linkedSteps: [1],
  },
  {
    id: "film-cond",
    label: "FiLM Conditioning",
    sublabel: "γ(O_t, k) ⊙ x + β(O_t, k)",
    role: "Conditioning",
    linkedSteps: [2, 3],
  },
  {
    id: "temporal-unet",
    label: "1D Temporal U-Net",
    sublabel: "Down/Mid/Up Conv1D Residual Blocks",
    role: "U-Net",
    linkedSteps: [3],
  },
  {
    id: "denoising-loop",
    label: "Denoising Loop (k=100..0)",
    sublabel: "DDPM / DDIM Cosine Noise Schedule",
    role: "Scheduler",
    linkedSteps: [4, 5, 7],
  },
  {
    id: "action-horizon",
    label: "Action Horizon Sequence",
    sublabel: "A_t:t+T_a Execution Chunk",
    role: "Action Output",
    linkedSteps: [6, 8],
  },
];

function makeGenericSteps(prefix: string): PaperStep[] {
  return [
    {
      stepNumber: 1,
      title: `${prefix} Input Feature Extraction`,
      subtitle: "Normalize sensor observations & keyframes",
      difficulty: "Easy",
      problemSlug: "rodrigues-rotation-formula",
      archRole: "Vision",
    },
    {
      stepNumber: 2,
      title: "State & Coordinate Parameterization",
      subtitle: "SO(3) / SE(3) tangent space representation",
      difficulty: "Easy",
      problemSlug: "paper-sinusoidal-embedding",
      archRole: "Conditioning",
    },
    {
      stepNumber: 3,
      title: "Core Optimization / Residual Block",
      subtitle: "Compute Jacobian & Gauss-Newton update",
      difficulty: "Medium",
      problemSlug: "paper-film-conditioning",
      archRole: "U-Net",
    },
    {
      stepNumber: 4,
      title: "Uncertainty & Scheduling Kernel",
      subtitle: "Covariances, weights, or step-size schedule",
      difficulty: "Medium",
      problemSlug: "kalman-filter-1d",
      archRole: "Scheduler",
    },
    {
      stepNumber: 5,
      title: "Closed-Loop Execution & Verification",
      subtitle: "Evaluate trajectory accuracy & runtime",
      difficulty: "Hard",
      problemSlug: "astar-grid-planner",
      archRole: "Action Output",
    },
  ];
}

export const RESEARCH_PAPERS: ResearchPaper[] = [
  // SLAM & 3D VISION
  {
    slug: "orb-slam",
    shortTitle: "ORB-SLAM",
    fullTitle: "ORB-SLAM: A Versatile and Accurate Monocular SLAM System",
    category: "SLAM & 3D VISION",
    categoryLabel: "SLAM & 3D Vision",
    year: 2015,
    authors: "Mur-Artal et al.",
    venue: "IEEE T-RO",
    steps: makeGenericSteps("ORB-SLAM"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "3d-gaussian-splatting",
    shortTitle: "3D Gaussian Splatting",
    fullTitle: "3D Gaussian Splatting for Real-Time Radiance Field Rendering",
    category: "SLAM & 3D VISION",
    categoryLabel: "SLAM & 3D Vision",
    year: 2023,
    authors: "Kerbl et al.",
    venue: "SIGGRAPH",
    steps: makeGenericSteps("3DGS"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "droid-slam",
    shortTitle: "DROID-SLAM",
    fullTitle: "DROID-SLAM: Deep Visual SLAM for Monocular, Stereo, and RGB-D Cameras",
    category: "SLAM & 3D VISION",
    categoryLabel: "SLAM & 3D Vision",
    year: 2021,
    authors: "Teed & Deng",
    venue: "NeurIPS",
    steps: makeGenericSteps("DROID-SLAM"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "loam-lidar-odometry",
    shortTitle: "LOAM (Lidar Odometry)",
    fullTitle: "LOAM: Lidar Odometry and Mapping in Real-time",
    category: "SLAM & 3D VISION",
    categoryLabel: "SLAM & 3D Vision",
    year: 2014,
    authors: "Zhang & Singh",
    venue: "RSS",
    steps: makeGenericSteps("LOAM"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },

  // CONTROL & PLANNING
  {
    slug: "mppi",
    shortTitle: "MPPI (Model Predictive Path Integral)",
    fullTitle: "Information Theoretic MPC for Model-Based Reinforcement Learning",
    category: "CONTROL & PLANNING",
    categoryLabel: "Control & Planning",
    year: 2017,
    authors: "Williams et al.",
    venue: "ICRA",
    steps: makeGenericSteps("MPPI"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "rrt-star",
    shortTitle: "RRT* Optimal Planning",
    fullTitle: "Sampling-based Algorithms for Optimal Motion Planning",
    category: "CONTROL & PLANNING",
    categoryLabel: "Control & Planning",
    year: 2011,
    authors: "Karaman & Frazzoli",
    venue: "IJRR",
    steps: makeGenericSteps("RRT*"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "ilqr",
    shortTitle: "iLQR Trajectory Optimization",
    fullTitle: "Synthesis and Stabilization of Complex Behaviors through Online Trajectory Optimization",
    category: "CONTROL & PLANNING",
    categoryLabel: "Control & Planning",
    year: 2012,
    authors: "Tassa et al.",
    venue: "IROS",
    steps: makeGenericSteps("iLQR"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },

  // EMBODIED AI & POLICY LEARNING
  {
    slug: "diffusion-policy",
    shortTitle: "Diffusion Policy",
    fullTitle: "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion",
    category: "EMBODIED AI & POLICY LEARNING",
    categoryLabel: "Embodied AI",
    year: 2023,
    authors: "Chi et al.",
    venue: "RSS",
    steps: DIFFUSION_POLICY_STEPS,
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "act",
    shortTitle: "ACT (Action Chunking Transformer)",
    fullTitle: "Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware",
    category: "EMBODIED AI & POLICY LEARNING",
    categoryLabel: "Embodied AI",
    year: 2023,
    authors: "Zhao et al.",
    venue: "RSS",
    steps: makeGenericSteps("ACT"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "ppo-quadruped",
    shortTitle: "PPO Quadruped Locomotion",
    fullTitle: "Learning to Walk in Minutes Using Massively Parallel Deep Reinforcement Learning",
    category: "EMBODIED AI & POLICY LEARNING",
    categoryLabel: "Embodied AI",
    year: 2022,
    authors: "Rudin et al.",
    venue: "CoRL",
    steps: makeGenericSteps("PPO"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
  {
    slug: "rt2-openvla",
    shortTitle: "RT-2 / OpenVLA",
    fullTitle: "OpenVLA: An Open-Source Vision-Language-Action Model",
    category: "EMBODIED AI & POLICY LEARNING",
    categoryLabel: "Embodied AI",
    year: 2024,
    authors: "Kim et al.",
    venue: "CoRL",
    steps: makeGenericSteps("OpenVLA"),
    archBlocks: DIFFUSION_ARCH_BLOCKS,
  },
];

export const PAPER_CATEGORIES: PaperCategory[] = [
  "SLAM & 3D VISION",
  "CONTROL & PLANNING",
  "EMBODIED AI & POLICY LEARNING",
];

export function getPaperBySlug(slug: string): ResearchPaper {
  return (
    RESEARCH_PAPERS.find((p) => p.slug === slug) ??
    RESEARCH_PAPERS.find((p) => p.slug === "diffusion-policy")!
  );
}
