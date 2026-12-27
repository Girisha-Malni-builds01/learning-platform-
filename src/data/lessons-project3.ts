import { LessonModule } from "@/types/curriculum";

export const PROJECT_3_LESSONS: LessonModule[] = [
  {
    slug: "se2-ackermann-kinematics",
    title: "3.1 Planar Lie Groups SO(2), SE(2) & Ackermann Kinematics",
    moduleCode: "PRJ-03 // MODULE 3.1",
    track: "Autonomous Vehicle Stack",
    difficulty: "Easy",
    summary:
      "Compose and invert planar homogeneous transforms T ∈ SE(2) and compute the Ackermann bicycle state derivative.",
    equations: [
      {
        label: "Homogeneous Transform T ∈ SE(2)",
        tex: String.raw`T = \begin{bmatrix} R & d \\ \mathbf{0}^T & 1 \end{bmatrix}, \quad T^{-1} = \begin{bmatrix} R^T & -R^T d \\ \mathbf{0}^T & 1 \end{bmatrix}`,
      },
      {
        label: "Ackermann Steering Kinematics",
        tex: String.raw`\dot{x} = v\cos\theta, \quad \dot{y} = v\sin\theta, \quad \dot{\theta} = \frac{v}{L}\tan\phi, \quad \dot{\phi} = u_2`,
      },
    ],
    nextLessonSlug: "lidar-ray-icp-svd",
    sketch: {
      type: "ackermann-se2",
      title: "SE(2) Rigid Transform & Ackermann Bicycle Model",
      caption: "Hover symbols to inspect rear-axle reference {B} and steering angle φ.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Map Frame", description: "Global inertial road coordinates." },
        { id: "frame-b", symbol: "{B}", label: "Rear-Axle Frame", description: "Vehicle pose (x, y, θ) ∈ SE(2)." },
        { id: "v-par", symbol: "v", label: "Longitudinal Speed", unit: "m/s", description: "ẋ = v cosθ, ẏ = v sinθ." },
        { id: "v-perp", symbol: "φ", label: "Front Steering Angle", unit: "rad", description: "Induces yaw rate θ̇ = (v/L) tanφ." },
        { id: "omega", symbol: "T⁻¹", label: "SE(2) Inverse", description: "[Rᵀ, −Rᵀd; 0, 1] maps world points into vehicle body frame." },
      ],
    },
    simulation: {
      mode: "ddr-kinematics",
      title: "Ackermann Curvature κ = tan(φ) / L Explorer",
      description: "Adjust speed v and steering rate to inspect vehicle turning curvature.",
      sliders: [
        { key: "vx", label: "v", unit: "m/s", min: 1.0, max: 15.0, step: 0.5, defaultValue: 5.0 },
        { key: "omega", label: "θ̇", unit: "rad/s", min: -0.8, max: 0.8, step: 0.05, defaultValue: 0.25 },
      ],
    },
    codingLab: {
      functionName: "se2_compose_and_invert",
      starterCode: `import numpy as np

def se2_matrix(x: float, y: float, theta: float) -> np.ndarray:
    c, s = np.cos(theta), np.sin(theta)
    return np.array([
        [c, -s, x],
        [s,  c, y],
        [0.0, 0.0, 1.0],
    ], dtype=np.float64)

def se2_inverse(T: np.ndarray) -> np.ndarray:
    R = T[:2, :2]
    d = T[:2, 2:3]
    out = np.eye(3, dtype=np.float64)
    out[:2, :2] = R.T
    out[:2, 2:3] = -(R.T @ d)
    return out

def se2_compose_and_invert(p01: np.ndarray, p12: np.ndarray) -> np.ndarray:
    """
    Compose T_02 = T_01 @ T_12 and return flattened T_02^-1[:2, 2] translation.
    """
    T01 = se2_matrix(*p01)
    T12 = se2_matrix(*p12)
    T02 = T01 @ T12
    T20 = se2_inverse(T02)
    return T20[:2, 2]
`,
      params: [
        { name: "p01", typeHint: "np.ndarray [x, y, θ]", defaultValue: "[1.0, 0.0, 0.0]" },
        { name: "p12", typeHint: "np.ndarray [x, y, θ]", defaultValue: "[2.0, 0.0, 0.0]" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Pure Translation)",
          inputs: { p01: "[1.0, 0.0, 0.0]", p12: "[2.0, 0.0, 0.0]" },
          expectedOutput: "[-3.0, 0.0]",
        },
      ],
    },
    architecture: {
      title: "Ackermann Vehicle Control Loop",
      prompt: "Keep SE(2) state estimation and steering control under 20 ms.",
      maxLatencyMs: 20,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "IMU + Wheel Speed", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.5 },
        { id: "estimator", label: "SE(2) Odometry", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.5 },
        { id: "planner", label: "Frenet Planner", allowedRatesHz: [10, 20], defaultRateHz: 20, computeMs: 7.0 },
        { id: "controller", label: "Pure Pursuit / MPC", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "Steer + Throttle", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Ackermann Kinematics Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "An Ackermann vehicle with wheelbase L = 2.5m drives at v = 10 m/s with steering angle φ = 0.1 rad (tan(0.1) ≈ 0.10033). What is its yaw rate θ̇ in rad/s?",
          formula: "\\dot{\\theta} = \\frac{v}{L}\\tan(\\phi)",
          expectedValue: 0.4013,
          unit: "rad/s",
          tolerancePercent: 1,
          explanation: "(10 / 2.5) * tan(0.1) = 4 * 0.10033 ≈ 0.4013 rad/s.",
        },
      ],
    },
  },
  {
    slug: "lidar-ray-icp-svd",
    title: "3.2 2D LiDAR Ray-Plane Intersection & SVD ICP",
    moduleCode: "PRJ-03 // MODULE 3.2",
    track: "Autonomous Vehicle Stack",
    difficulty: "Medium",
    summary:
      "Simulate a 200-ray 200° FOV LiDAR scanner intersecting wall planes s = d / (n · r), and align 2D point clouds via SVD Procrustes rotation R = U Vᵀ and centroid translation.",
    nextLessonSlug: "nonlinear-poseslam",
    sketch: {
      type: "lidar-ray-plane",
      title: "200-Ray 200° LiDAR Scanner & SVD Procrustes ICP",
      caption: "Hover symbols to inspect ray-plane intersection s = d / (n · r).",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Corridor Wall Plane", description: "Half-space (n, d) where n·x = d." },
        { id: "frame-b", symbol: "{B}", label: "Vehicle LiDAR Origin", description: "Transforms wall normals (n^b, d^b) into body frame." },
        { id: "v-par", symbol: "r_i", label: "Unit Ray Vector", description: "200 rays spanning −100° to +100°." },
        { id: "v-perp", symbol: "s", label: "Hit Distance", unit: "m", description: "s = d / (n · r) valid when n · r > 0." },
        { id: "omega", symbol: "R=UVᵀ", label: "SVD Procrustes", description: "Optimal rotation aligning centered source & target clouds." },
      ],
    },
    simulation: {
      mode: "lidar-corridor",
      title: "200-Ray 200° FOV Corridor LiDAR Scanner",
      description:
        "Adjust vehicle pose (x, y, θ) in the corridor to inspect real-time ray-wall intersections and body-frame scan geometry.",
      sliders: [
        { key: "x", label: "x", unit: "m", min: -3.0, max: 3.0, step: 0.2, defaultValue: 0.0 },
        { key: "y", label: "y", unit: "m", min: -2.0, max: 2.0, step: 0.2, defaultValue: 0.0 },
        { key: "theta", label: "θ", unit: "deg", min: -45, max: 45, step: 5, defaultValue: 10 },
      ],
    },
    codingLab: {
      functionName: "icp_align_step",
      starterCode: `import numpy as np

def ray_line_intersect(n: np.ndarray, d: float, ray: np.ndarray) -> float:
    denom = float(np.dot(n, ray))
    if denom <= 1e-9:
        return np.inf
    s = d / denom
    return s if s > 0.0 else np.inf

def icp_align_step(source_pts: np.ndarray, target_pts: np.ndarray) -> np.ndarray:
    """
    Compute one SVD Procrustes alignment step mapping source_pts (N, 2) -> target_pts (N, 2).
    Returns [dx, dy, dtheta_rad].
    """
    src = np.asarray(source_pts, dtype=np.float64)
    tgt = np.asarray(target_pts, dtype=np.float64)
    mu_s = np.mean(src, axis=0)
    mu_t = np.mean(tgt, axis=0)
    H = (tgt - mu_t).T @ (src - mu_s)
    U, _, Vt = np.linalg.svd(H)
    R = U @ Vt
    if np.linalg.det(R) < 0:
        U[:, -1] *= -1
        R = U @ Vt
    t = mu_t - R @ mu_s
    theta = float(np.arctan2(R[1, 0], R[0, 0]))
    return np.array([t[0], t[1], theta], dtype=np.float64)
`,
      params: [
        { name: "source_pts", typeHint: "np.ndarray (N, 2)", defaultValue: "[[0.0, 0.0], [1.0, 0.0], [0.0, 1.0]]" },
        { name: "target_pts", typeHint: "np.ndarray (N, 2)", defaultValue: "[[1.0, 2.0], [2.0, 2.0], [1.0, 3.0]]" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Pure Shift)",
          inputs: {
            source_pts: "[[0.0, 0.0], [1.0, 0.0], [0.0, 1.0]]",
            target_pts: "[[1.0, 2.0], [2.0, 2.0], [1.0, 3.0]]",
          },
          expectedOutput: "[1.0, 2.0, 0.0]",
        },
      ],
    },
    architecture: {
      title: "LiDAR Scan-Matching Pipeline",
      prompt: "Run 20Hz LiDAR scan matching within 25 ms.",
      maxLatencyMs: 25,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "2D LiDAR (200 rays)", allowedRatesHz: [10, 20, 40], defaultRateHz: 20, computeMs: 3.0 },
        { id: "estimator", label: "SVD ICP Matcher", allowedRatesHz: [10, 20], defaultRateHz: 20, computeMs: 6.0 },
        { id: "planner", label: "Corridor Planner", allowedRatesHz: [10, 20], defaultRateHz: 10, computeMs: 7.0 },
        { id: "controller", label: "Ackermann MPC", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "Steer / Drive", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Ray-Plane Intersection Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "A wall plane has unit normal n = [1, 0] and offset d = 6.0m. A LiDAR ray points along r = [0.6, 0.8]. What is the intersection distance s = d / (n · r)?",
          formula: "s = \\frac{6.0}{[1, 0] \\cdot [0.6, 0.8]}",
          expectedValue: 10.0,
          unit: "m",
          tolerancePercent: 1,
          explanation: "n · r = 0.6, so s = 6.0 / 0.6 = 10.0 m.",
        },
      ],
    },
  },
  {
    slug: "nonlinear-poseslam",
    title: "3.3 Nonlinear PoseSLAM & Loop Closure Optimization",
    moduleCode: "PRJ-03 // MODULE 3.3",
    track: "Autonomous Vehicle Stack",
    difficulty: "Hard",
    summary:
      "Formulate Gauss-Newton pose-graph optimization over SE(2) nodes with sequential odometry edges and a loop-closure constraint (T_5 -> T_2), collapsing accumulated drift.",
    nextLessonSlug: "frenet-quintic-trajectories",
    sketch: {
      type: "ekf-covariance",
      title: "SE(2) Pose Graph & Loop Closure (T_5 -> T_2)",
      caption: "Hover symbols to inspect odometry drift vs. loop-closure covariance collapse.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Anchor Node T_0", description: "Fixed gauge reference pose." },
        { id: "frame-b", symbol: "T_5→T_2", label: "Loop Closure Edge", description: "Relative ICP measurement constraining pose 5 back to pose 2." },
        { id: "v-par", symbol: "J", label: "Sparse Jacobian", description: "Linearizes SE(2) edge residuals e_ij." },
        { id: "v-perp", symbol: "Δx", label: "Gauss-Newton Step", description: "Solves (Jᵀ Ω J) Δx = −Jᵀ Ω e." },
        { id: "omega", symbol: "Σ_post", label: "Collapsed Covariance", description: "Uncertainty shrinks across the entire loop." },
      ],
    },
    simulation: {
      mode: "se2-poseslam",
      title: "Pre- vs. Post-Loop-Closure Covariance Ellipses",
      description:
        "Adjust odometry drift and loop-closure confidence to see pose-graph covariance collapse.",
      sliders: [
        { key: "drift", label: "Odom Drift", unit: "m", min: 0.2, max: 2.5, step: 0.1, defaultValue: 1.4 },
        { key: "loopWeight", label: "Loop Weight", unit: "×", min: 0.1, max: 1.0, step: 0.1, defaultValue: 0.8 },
      ],
    },
    codingLab: {
      functionName: "gauss_newton_1d_pose_step",
      starterCode: `import numpy as np

def gauss_newton_1d_pose_step(x_init: np.ndarray, odom: np.ndarray, loop_meas: float) -> np.ndarray:
    """
    Solve linearized pose-graph update for 3 poses [x1, x2, x3] anchored at x0=0
    with odometry edges and a loop constraint (x3 - x1 = loop_meas).
    """
    # Linear design matrix A for [x1-0, x2-x1, x3-x2, x3-x1]
    A = np.array([
        [ 1.0,  0.0,  0.0],
        [-1.0,  1.0,  0.0],
        [ 0.0, -1.0,  1.0],
        [-1.0,  0.0,  1.0],
    ], dtype=np.float64)
    b = np.array([odom[0], odom[1], odom[2], loop_meas], dtype=np.float64)
    return np.linalg.solve(A.T @ A, A.T @ b)
`,
      params: [
        { name: "x_init", typeHint: "np.ndarray (3,)", defaultValue: "[1.0, 2.0, 3.0]" },
        { name: "odom", typeHint: "np.ndarray (3,)", defaultValue: "[1.0, 1.0, 1.0]" },
        { name: "loop_meas", typeHint: "float", defaultValue: "2.4" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Loop Closure)",
          inputs: { x_init: "[1.0, 2.0, 3.0]", odom: "[1.0, 1.0, 1.0]", loop_meas: "2.4" },
          expectedOutput: "[0.9, 2.1, 3.3]",
        },
      ],
    },
    architecture: {
      title: "PoseSLAM Back-End Loop",
      prompt: "Run front-end ICP at 20Hz and PoseSLAM back-end asynchronously.",
      maxLatencyMs: 30,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "LiDAR + Wheel", allowedRatesHz: [10, 20], defaultRateHz: 20, computeMs: 3.0 },
        { id: "estimator", label: "PoseSLAM (G-N)", allowedRatesHz: [5, 10, 20], defaultRateHz: 10, computeMs: 12.0 },
        { id: "planner", label: "Global Route", allowedRatesHz: [5, 10], defaultRateHz: 5, computeMs: 7.0 },
        { id: "controller", label: "MPC Tracker", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "Steer / Drive", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "PoseSLAM Normal Equations Check",
      questions: [
        {
          id: "q1",
          kind: "mcq",
          prompt: "Why must pose x_0 be anchored (or given a prior) in a PoseSLAM factor graph?",
          options: [
            { id: "a", label: "Without an anchor, JᵀΩJ is rank-deficient due to global rigid-body gauge freedom" },
            { id: "b", label: "To double the number of loop closures" },
            { id: "c", label: "To convert SE(2) into SO(3)" },
          ],
          correctOptionId: "a",
          explanation: "Relative pose factors are invariant to global translation/rotation, so an anchor removes the nullspace.",
        },
      ],
    },
  },
  {
    slug: "frenet-quintic-trajectories",
    title: "3.4 Frenet-Frame Quintic Polynomial Lane-Change Trajectories",
    moduleCode: "PRJ-03 // MODULE 3.4",
    track: "Autonomous Vehicle Stack",
    difficulty: "Hard",
    summary:
      "Solve the 6×6 linear boundary-value system for a 5th-order lateral trajectory d(s) matching start/goal position, slope, and curvature, minimizing integrated lateral jerk.",
    equations: [
      {
        label: "Lateral Jerk Cost Functional",
        tex: String.raw`J(d) = \int_0^T \left(\frac{d^3 d(\tau)}{d\tau^3}\right)^2 d\tau + \beta T`,
      },
    ],
    sketch: {
      type: "ackermann-se2",
      title: "Frenet-Frame (s, d) Quintic Lane Change",
      caption: "Hover symbols to inspect longitudinal arc-length s and lateral offset d(s).",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Road Centerline", description: "Reference Frenet arc-length coordinate s." },
        { id: "frame-b", symbol: "d(s)", label: "Lateral Offset", unit: "m", description: "5th-order polynomial smoothly shifting from 0 to d_g." },
        { id: "v-par", symbol: "α_0..5", label: "Quintic Coeffs", description: "Solved from 6×6 boundary conditions on position, slope, curvature." },
        { id: "v-perp", symbol: "J_jerk", label: "Integrated Jerk", description: "∫ (d'''(τ))² dτ + βT trades comfort vs maneuver duration T." },
        { id: "omega", symbol: "d_g", label: "Target Lane Offset", unit: "m", description: "Typically 3.5m standard highway lane width." },
      ],
    },
    simulation: {
      mode: "quintic-lane",
      title: "Quintic Lane-Change Trajectory & Jerk Cost",
      description: "Adjust target lane offset d_g and maneuver horizon s_g to inspect smooth C² curvature.",
      sliders: [
        { key: "dg", label: "d_g", unit: "m", min: 2.0, max: 4.5, step: 0.5, defaultValue: 3.5 },
        { key: "sg", label: "s_g", unit: "m", min: 15, max: 50, step: 5, defaultValue: 30 },
      ],
    },
    codingLab: {
      functionName: "solve_quintic_lateral",
      starterCode: `import numpy as np

def solve_quintic_lateral(d_g: float, s_g: float) -> np.ndarray:
    """
    Solve 6x6 boundary system for d(s) = a0 + a1*s + a2*s^2 + a3*s^3 + a4*s^4 + a5*s^5
    with [d(0), d'(0), d''(0)] = [0, 0, 0] and [d(s_g), d'(s_g), d''(s_g)] = [d_g, 0, 0].
    Returns [a0, a1, a2, a3, a4, a5].
    """
    A = np.array([
        [1, 0, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0],
        [0, 0, 2, 0, 0, 0],
        [1, s_g, s_g**2, s_g**3, s_g**4, s_g**5],
        [0, 1, 2*s_g, 3*s_g**2, 4*s_g**3, 5*s_g**4],
        [0, 0, 2, 6*s_g, 12*s_g**2, 20*s_g**3],
    ], dtype=np.float64)
    b = np.array([0.0, 0.0, 0.0, d_g, 0.0, 0.0], dtype=np.float64)
    return np.linalg.solve(A, b)
`,
      params: [
        { name: "d_g", typeHint: "float (m)", defaultValue: "3.5" },
        { name: "s_g", typeHint: "float (m)", defaultValue: "10.0" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (d_g=3.5, s_g=10)",
          inputs: { d_g: "3.5", s_g: "10.0" },
          expectedOutput: "[0.0, 0.0, 0.0, 0.035, -0.00525, 0.00021]",
        },
      ],
    },
    architecture: {
      title: "Frenet Trajectory & Ackermann Control",
      prompt: "Keep Frenet polynomial generation + tracking under 20 ms.",
      maxLatencyMs: 20,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "Lane + LiDAR", allowedRatesHz: [20, 50], defaultRateHz: 20, computeMs: 3.0 },
        { id: "estimator", label: "Frenet Localization", allowedRatesHz: [20, 50], defaultRateHz: 20, computeMs: 3.0 },
        { id: "planner", label: "Quintic Jerk Opt", allowedRatesHz: [10, 20], defaultRateHz: 20, computeMs: 6.0 },
        { id: "controller", label: "Stanley / MPC", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "Steer Actuator", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Quintic Polynomial Boundary Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "For a rest-to-rest quintic d(s) = α_3 s³ + α_4 s⁴ + α_5 s⁵ with d(1) = 1.0, d'(1) = 0, d''(1) = 0, what is α_3?",
          formula: "d(s) = 10s^3 - 15s^4 + 6s^5",
          expectedValue: 10.0,
          unit: "",
          tolerancePercent: 1,
          explanation: "The canonical normalized minimum-jerk quintic is 10s³ − 15s⁴ + 6s⁵, so α_3 = 10.",
        },
      ],
    },
  },
];
