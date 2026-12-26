export interface SystemDesignSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface SystemDesignTopic {
  slug: string;
  sectionNumber: string; // "01" | "02" | "03"
  sectionTitle: string;
  title: string;
  summary: string;
  readTime: string;
  badge?: "Lab" | "ROS 2";
  latencyBudgets: {
    stage: string;
    budgetMs: number;
    rateHz: string;
  }[];
  sections: SystemDesignSection[];
}

export const SYSTEM_DESIGN_SECTIONS = [
  {
    number: "01",
    title: "Understanding autonomy stacks",
  },
  {
    number: "02",
    title: "Sensors, calibration & timing",
  },
  {
    number: "03",
    title: "Production ROS 2 & Gazebo architectures",
  },
] as const;

const DEFAULT_SECTIONS: SystemDesignSection[] = [
  {
    id: "from-algorithm-to-robot",
    heading: "From an algorithm to a working robot",
    paragraphs: [
      "A clean Jupyter notebook implementation of an EKF or MPC solver is only 15% of a production autonomy stack. On physical hardware, sensors arrive asynchronously over USB, Ethernet, and CAN-FD, clocks drift by milliseconds per minute, and compute contention can stall a 500Hz torque loop.",
      "Robotics system design is the discipline of budgeting latency, isolating failure domains, and structuring deterministic dataflows between perception, estimation, planning, and actuation.",
    ],
  },
  {
    id: "main-parts-of-autonomy-stack",
    heading: "The main parts of an autonomy stack",
    paragraphs: [
      "Every autonomous system—whether a warehouse AMR, a 6-DOF bin-picking arm, or a quadruped—decomposes into five coupled stages: Sensors, State Estimation, Planning, Control, and Actuators.",
    ],
    bullets: [
      "Sensors: Raw drivers publishing time-stamped IMU, wheel ticks, RGB-D, and LiDAR packets.",
      "State Estimation: High-rate odometry fusion (200–1000Hz) paired with slower map-frame localization (10–40Hz).",
      "Planning: Global topological/geometric pathing plus local receding-horizon collision avoidance.",
      "Control & Actuators: Hard real-time torque, velocity, or impedance loops with hardware safety watchdogs.",
    ],
  },
  {
    id: "realtime-constraints",
    heading: "Real-time constraints to get right",
    paragraphs: [
      "Latency jitter is often more dangerous than average latency. A 5ms control loop that occasionally spikes to 45ms during garbage collection or DDS serialization will excite mechanical resonance or trip joint-following fault limits.",
      "Isolate hard real-time actuator loops onto dedicated CPU cores (`isolcpus` + `PREEMPT_RT`), use zero-copy intra-process IPC where possible, and size DDS QoS reliability policies per topic.",
    ],
  },
  {
    id: "start-with-hardware-sensors",
    heading: "Start with the hardware & sensors",
    paragraphs: [
      "Before choosing a neural planner or SLAM backend, audit your sensor bandwidth, hardware trigger lines, and worst-case compute budget. Reliable autonomy is built bottom-up from deterministic timestamps and well-calibrated extrinsics.",
    ],
  },
];

export const SYSTEM_DESIGN_TOPICS: SystemDesignTopic[] = [
  {
    slug: "what-is-robotics-system-design",
    sectionNumber: "01",
    sectionTitle: "Understanding autonomy stacks",
    title: "What is robotics system design?",
    summary:
      "How to bridge isolated perception and control algorithms into a deterministic, fault-tolerant autonomy architecture.",
    readTime: "5 min read",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 4, rateHz: "100 Hz" },
      { stage: "State Estimation", budgetMs: 3, rateHz: "200 Hz" },
      { stage: "Planning", budgetMs: 12, rateHz: "20 Hz" },
      { stage: "Control", budgetMs: 2, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 1, rateHz: "1 kHz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "deterministic-vs-learned",
    sectionNumber: "01",
    sectionTitle: "Understanding autonomy stacks",
    title: "Deterministic control vs. learned policies",
    summary:
      "Where classical MPC and Operational Space Control shine versus when visuomotor diffusion or RL policies win.",
    readTime: "6 min read",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 8, rateHz: "30 Hz" },
      { stage: "State Estimation", budgetMs: 2, rateHz: "500 Hz" },
      { stage: "Planning", budgetMs: 45, rateHz: "10 Hz" },
      { stage: "Control", budgetMs: 2, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 1, rateHz: "1 kHz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "realtime-loops-latency",
    sectionNumber: "01",
    sectionTitle: "Understanding autonomy stacks",
    title: "Real-time loops & latency budgets",
    summary:
      "Allocating end-to-end millisecond budgets across perception, planning, and PREEMPT_RT actuator threads.",
    readTime: "7 min read",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 2, rateHz: "500 Hz" },
      { stage: "State Estimation", budgetMs: 1.5, rateHz: "500 Hz" },
      { stage: "Planning", budgetMs: 10, rateHz: "50 Hz" },
      { stage: "Control", budgetMs: 1.5, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 0.5, rateHz: "1 kHz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "time-synchronization",
    sectionNumber: "02",
    sectionTitle: "Sensors, calibration & timing",
    title: "Time synchronization (PTP/NTP & hardware triggers)",
    summary:
      "Eliminating multi-sensor skew between IMU, global-shutter cameras, and spinning LiDAR using IEEE 1588 PTP and PPS.",
    readTime: "6 min read",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 0.2, rateHz: "PPS Sync" },
      { stage: "State Estimation", budgetMs: 2, rateHz: "400 Hz" },
      { stage: "Planning", budgetMs: 15, rateHz: "20 Hz" },
      { stage: "Control", budgetMs: 2, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 1, rateHz: "1 kHz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "extrinsic-calibration",
    sectionNumber: "02",
    sectionTitle: "Sensors, calibration & timing",
    title: "Extrinsic calibration pipelines",
    summary:
      "Estimating rigid SE(3) transforms between camera-IMU, LiDAR-base_link, and hand-eye manipulator frames.",
    readTime: "8 min read",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 5, rateHz: "30 Hz" },
      { stage: "State Estimation", budgetMs: 4, rateHz: "100 Hz" },
      { stage: "Planning", budgetMs: 12, rateHz: "20 Hz" },
      { stage: "Control", budgetMs: 2, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 1, rateHz: "1 kHz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "sensor-failure-watchdogs",
    sectionNumber: "02",
    sectionTitle: "Sensors, calibration & timing",
    title: "Sensor failure modes & watchdogs",
    summary:
      "Detecting frozen camera streams, IMU saturation, and LiDAR blind-spots before they destabilize closed-loop control.",
    readTime: "5 min read",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 3, rateHz: "100 Hz" },
      { stage: "State Estimation", budgetMs: 2, rateHz: "200 Hz" },
      { stage: "Planning", budgetMs: 10, rateHz: "20 Hz" },
      { stage: "Control", budgetMs: 1, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 0.5, rateHz: "E-Stop" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "warehouse-amr-fleet",
    sectionNumber: "03",
    sectionTitle: "Production ROS 2 & Gazebo architectures",
    title: "Warehouse AMR Fleet Navigation",
    summary:
      "Designing a Nav2 + AMCL + DDS fleet architecture with dynamic obstacle costmaps and traffic negotiation.",
    readTime: "9 min read",
    badge: "ROS 2",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 5, rateHz: "40 Hz" },
      { stage: "State Estimation", budgetMs: 4, rateHz: "100 Hz" },
      { stage: "Planning", budgetMs: 18, rateHz: "20 Hz" },
      { stage: "Control", budgetMs: 3, rateHz: "50 Hz" },
      { stage: "Actuators", budgetMs: 2, rateHz: "100 Hz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "bin-picking-cell",
    sectionNumber: "03",
    sectionTitle: "Production ROS 2 & Gazebo architectures",
    title: "6-DOF Bin-Picking Cell",
    summary:
      "Combining RGB-D FoundationPose estimation, MoveIt 2 collision-free IK, and ros2_control trajectory execution.",
    readTime: "8 min read",
    badge: "Lab",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 12, rateHz: "30 Hz" },
      { stage: "State Estimation", budgetMs: 15, rateHz: "30 Hz" },
      { stage: "Planning", budgetMs: 35, rateHz: "10 Hz" },
      { stage: "Control", budgetMs: 2, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 1, rateHz: "1 kHz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "autonomous-drone-inspection",
    sectionNumber: "03",
    sectionTitle: "Production ROS 2 & Gazebo architectures",
    title: "Autonomous Drone Inspection",
    summary:
      "High-rate VIO state estimation paired with PX4 offboard trajectory setpoints over uXRCE-DDS.",
    readTime: "7 min read",
    badge: "ROS 2",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 3, rateHz: "200 Hz" },
      { stage: "State Estimation", budgetMs: 4, rateHz: "200 Hz" },
      { stage: "Planning", budgetMs: 12, rateHz: "30 Hz" },
      { stage: "Control", budgetMs: 1.5, rateHz: "250 Hz" },
      { stage: "Actuators", budgetMs: 1, rateHz: "400 Hz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
  {
    slug: "quadruped-stair-climbing",
    sectionNumber: "03",
    sectionTitle: "Production ROS 2 & Gazebo architectures",
    title: "Quadruped Stair Climbing",
    summary:
      "Deploying a 50Hz RL locomotion policy alongside a 500Hz PD joint-impedance loop and elevation mapping.",
    readTime: "9 min read",
    badge: "Lab",
    latencyBudgets: [
      { stage: "Sensors", budgetMs: 4, rateHz: "100 Hz" },
      { stage: "State Estimation", budgetMs: 1.5, rateHz: "500 Hz" },
      { stage: "Planning", budgetMs: 8, rateHz: "50 Hz" },
      { stage: "Control", budgetMs: 1.5, rateHz: "500 Hz" },
      { stage: "Actuators", budgetMs: 0.5, rateHz: "1 kHz" },
    ],
    sections: DEFAULT_SECTIONS,
  },
];

export function getSystemDesignTopic(slug: string): SystemDesignTopic {
  return (
    SYSTEM_DESIGN_TOPICS.find((t) => t.slug === slug) ??
    SYSTEM_DESIGN_TOPICS[0]
  );
}
