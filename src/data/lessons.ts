import { LessonModule } from "@/types/curriculum";
import { PROJECT_1_LESSONS } from "./lessons-project1";
import { PROJECT_2_LESSONS } from "./lessons-project2";
import { PROJECT_3_LESSONS } from "./lessons-project3";

export const LESSON_MODULES: LessonModule[] = [
  {
    slug: "so3-rodrigues-rotation",
    title: "SO(3) Kinematics & Rodrigues' Exponential Map",
    moduleCode: "MOD-01 // SPATIAL ALGEBRA",
    track: "Spatial Linear Algebra",
    difficulty: "Easy",
    summary:
      "Derive the closed-form exponential map from so(3) to SO(3), inspect coordinate frame transforms, simulate covariance/sensor projections, and verify your NumPy kernel.",
    nextLessonSlug: "amcl-odometry-motion-model",
    sketch: {
      type: "so3-rodrigues",
      title: "Rigid-Body Frame Rotation: World {W} -> Body {B}",
      caption: "Hover any vector or frame symbol to inspect its physical meaning.",
      callouts: [
        {
          id: "frame-w",
          symbol: "{W}",
          label: "World Inertial Frame",
          description: "Fixed ENU reference frame with orthonormal basis (X_w, Y_w, Z_w).",
        },
        {
          id: "frame-b",
          symbol: "{B}",
          label: "Body Frame",
          description: "Robot-fixed frame rotated by R(k, θ) ∈ SO(3) relative to {W}.",
        },
        {
          id: "v-par",
          symbol: "v_∥",
          label: "Parallel Component",
          unit: "m",
          description: "Projection (k · v)k invariant under rotation around axis k.",
        },
        {
          id: "v-perp",
          symbol: "v_⊥",
          label: "Orthogonal Component",
          unit: "m",
          description: "Planar component v − v_∥ rotated by angle θ in the plane normal to k.",
        },
        {
          id: "omega",
          symbol: "ω",
          label: "Angular Velocity Vector",
          unit: "rad/s",
          description: "Instantaneous rotation rate ω = θ̇ k in the Lie algebra so(3).",
        },
      ],
    },
    simulation: {
      mode: "gaussian-ellipse",
      title: "2D Pose Uncertainty & Covariance Ellipse",
      description:
        "Adjust longitudinal/lateral standard deviations (σ_x, σ_y) and heading rotation θ to observe the 2σ Mahalanobis uncertainty ellipse in real time.",
      sliders: [
        { key: "sigmaX", label: "σ_x", unit: "m", min: 0.2, max: 2.5, step: 0.1, defaultValue: 1.2 },
        { key: "sigmaY", label: "σ_y", unit: "m", min: 0.2, max: 2.5, step: 0.1, defaultValue: 0.5 },
        { key: "theta", label: "θ", unit: "deg", min: 0, max: 180, step: 5, defaultValue: 35 },
      ],
    },
    codingLab: {
      functionName: "rodrigues_rotate",
      starterCode: `import numpy as np

def rodrigues_rotate(v: np.ndarray, axis: np.ndarray, theta: float) -> np.ndarray:
    """
    Rotate 3D vector v around unitized axis by theta radians using Rodrigues' formula.
    """
    v = np.asarray(v, dtype=np.float64)
    k = np.asarray(axis, dtype=np.float64)
    k = k / np.linalg.norm(k)

    kx, ky, kz = k
    K = np.array([
        [0.0, -kz, ky],
        [kz, 0.0, -kx],
        [-ky, kx, 0.0],
    ], dtype=np.float64)

    R = np.eye(3) + np.sin(theta) * K + (1.0 - np.cos(theta)) * (K @ K)
    return R @ v
`,
      params: [
        { name: "v", typeHint: "np.ndarray (3,)", defaultValue: "[1.0, 0.0, 0.0]" },
        { name: "axis", typeHint: "np.ndarray (3,)", defaultValue: "[0.0, 0.0, 1.0]" },
        { name: "theta", typeHint: "float (rad)", defaultValue: "1.57079632679" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1",
          inputs: { v: "[1.0, 0.0, 0.0]", axis: "[0.0, 0.0, 1.0]", theta: "1.57079632679" },
          expectedOutput: "[0.0, 1.0, 0.0]",
        },
        {
          id: "case-2",
          label: "Case 2",
          inputs: { v: "[0.0, 1.0, 0.0]", axis: "[1.0, 0.0, 0.0]", theta: "3.14159265359" },
          expectedOutput: "[0.0, -1.0, 0.0]",
        },
      ],
    },
    architecture: {
      title: "6-DOF Attitude Estimation & Control Pipeline",
      prompt:
        "Wire the 5 autonomy stages in order and choose update rates that satisfy the ≤ 25 ms end-to-end latency budget and ≥ 200 Hz control loop requirement.",
      maxLatencyMs: 25,
      minControlRateHz: 200,
      stages: [
        { id: "sensors", label: "Sensors (IMU + Encoders)", allowedRatesHz: [50, 200, 500], defaultRateHz: 200, computeMs: 2.0 },
        { id: "estimator", label: "State Estimator (ES-EKF)", allowedRatesHz: [50, 100, 200], defaultRateHz: 200, computeMs: 3.5 },
        { id: "planner", label: "Planner (Trajectory)", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 8.0 },
        { id: "controller", label: "Controller (SE(3) PD)", allowedRatesHz: [100, 200, 500], defaultRateHz: 200, computeMs: 2.0 },
        { id: "actuators", label: "Actuators (CAN-FD)", allowedRatesHz: [200, 500, 1000], defaultRateHz: 500, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "SO(3) Mastery Verification",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "A vector v = [2, 0, 0] is rotated by θ = 60° (π/3 rad) around Z = [0, 0, 1]. What is the resulting y-coordinate?",
          formula: "v_y' = 2 \\sin(60^\\circ)",
          expectedValue: 1.732,
          unit: "m",
          tolerancePercent: 1,
          explanation: "2 * sin(60°) = 2 * 0.866025 = 1.732 m.",
        },
        {
          id: "q2",
          kind: "mcq",
          prompt: "Which property holds for every rotation matrix R ∈ SO(3)?",
          options: [
            { id: "a", label: "RᵀR = I and det(R) = +1" },
            { id: "b", label: "RᵀR = I and det(R) = -1" },
            { id: "c", label: "R + Rᵀ = 0" },
          ],
          correctOptionId: "a",
          explanation: "SO(3) is the special orthogonal group: orthogonal (RᵀR = I) with proper orientation (det(R) = +1).",
        },
      ],
    },
  },
  {
    slug: "amcl-odometry-motion-model",
    title: "Differential-Drive Odometry & Likelihood Fields",
    moduleCode: "MOD-02 // LOCALIZATION",
    track: "Mobile Autonomy",
    difficulty: "Medium",
    summary:
      "Connect wheel encoder kinematics, LiDAR likelihood fields, and stereo depth geometry inside a deterministic ROS 2 navigation pipeline.",
    sketch: {
      type: "differential-drive",
      title: "Differential-Drive Kinematics: World {W} -> Body {B}",
      caption: "Hover any kinematic symbol to inspect wheel-to-chassis coupling.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Map / World Frame", description: "Global warehouse occupancy coordinate frame." },
        { id: "frame-b", symbol: "{B}", label: "Robot Base Link", description: "Midpoint between left and right drive wheels." },
        { id: "v-par", symbol: "v_∥", label: "Forward Linear Velocity", unit: "m/s", description: "v = r(ω_R + ω_L) / 2 along Body +X." },
        { id: "v-perp", symbol: "v_⊥", label: "Non-Holonomic Constraint", unit: "m/s", description: "Zero lateral slip ideal constraint: v_⊥ = 0." },
        { id: "omega", symbol: "ω", label: "Yaw Rate", unit: "rad/s", description: "ω = r(ω_R − ω_L) / L around Body +Z." },
      ],
    },
    simulation: {
      mode: "stereo-depth",
      title: "Stereo Disparity & Depth Sensitivity",
      description:
        "Tune focal length f and stereo baseline B to inspect depth resolution Z = f·B / d across obstacle ranges.",
      sliders: [
        { key: "focal", label: "f", unit: "px", min: 200, max: 1200, step: 50, defaultValue: 600 },
        { key: "baseline", label: "B", unit: "m", min: 0.05, max: 0.5, step: 0.05, defaultValue: 0.15 },
        { key: "disparity", label: "d", unit: "px", min: 4, max: 80, step: 2, defaultValue: 24 },
      ],
    },
    codingLab: {
      functionName: "odometry_step",
      starterCode: `import numpy as np

def odometry_step(pose: np.ndarray, odom: np.ndarray) -> np.ndarray:
    """
    Predict next 2D pose [x, y, theta] from [delta_rot1, delta_trans, delta_rot2].
    """
    x, y, theta = np.asarray(pose, dtype=np.float64)
    d_rot1, d_trans, d_rot2 = np.asarray(odom, dtype=np.float64)
    x_new = x + d_trans * np.cos(theta + d_rot1)
    y_new = y + d_trans * np.sin(theta + d_rot1)
    theta_new = theta + d_rot1 + d_rot2
    return np.array([x_new, y_new, theta_new], dtype=np.float64)
`,
      params: [
        { name: "pose", typeHint: "np.ndarray (3,)", defaultValue: "[0.0, 0.0, 0.0]" },
        { name: "odom", typeHint: "np.ndarray (3,)", defaultValue: "[0.0, 1.0, 0.0]" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1",
          inputs: { pose: "[0.0, 0.0, 0.0]", odom: "[0.0, 1.0, 0.0]" },
          expectedOutput: "[1.0, 0.0, 0.0]",
        },
      ],
    },
    architecture: {
      title: "Warehouse AMR Localization & Nav2 Loop",
      prompt:
        "Wire the 5 AMR nodes in sequence and maintain ≤ 30 ms total latency with ≥ 50 Hz local control.",
      maxLatencyMs: 30,
      minControlRateHz: 50,
      stages: [
        { id: "sensors", label: "Sensors (2D LiDAR + Wheel)", allowedRatesHz: [10, 20, 40], defaultRateHz: 20, computeMs: 4.0 },
        { id: "estimator", label: "State Estimator (AMCL)", allowedRatesHz: [10, 25, 50], defaultRateHz: 25, computeMs: 6.0 },
        { id: "planner", label: "Planner (DWA / Nav2)", allowedRatesHz: [10, 20, 40], defaultRateHz: 20, computeMs: 10.0 },
        { id: "controller", label: "Controller (Pure Pursuit)", allowedRatesHz: [20, 50, 100], defaultRateHz: 50, computeMs: 2.0 },
        { id: "actuators", label: "Actuators (Motor Drive)", allowedRatesHz: [50, 100, 200], defaultRateHz: 100, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Odometry & Stereo Mastery Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "A stereo camera has focal length f = 600 px and baseline B = 0.20 m. If disparity d = 24 px, what is the depth Z in meters?",
          formula: "Z = \\frac{f \\cdot B}{d}",
          expectedValue: 5.0,
          unit: "m",
          tolerancePercent: 1,
          explanation: "Z = (600 * 0.20) / 24 = 120 / 24 = 5.0 m.",
        },
      ],
    },
  },
  ...PROJECT_1_LESSONS,
  ...PROJECT_2_LESSONS,
  ...PROJECT_3_LESSONS,
];

export function getLessonBySlug(slug: string): LessonModule {
  return (
    LESSON_MODULES.find((l) => l.slug === slug) ?? LESSON_MODULES[0]
  );
}
