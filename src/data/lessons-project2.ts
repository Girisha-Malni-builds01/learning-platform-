import { LessonModule } from "@/types/curriculum";

export const PROJECT_2_LESSONS: LessonModule[] = [
  {
    slug: "ddr-configuration-kinematics",
    title: "2.1 Configuration Space Q = R² × [0, 2π) & DDR Kinematics",
    moduleCode: "PRJ-02 // MODULE 2.1",
    track: "Differential-Drive & Stereo Vision",
    difficulty: "Easy",
    summary:
      "Model a 2-wheel differential-drive robot (L = 0.5m, r = 0.1m) on Q = R² × [0, 2π), compute wheel center offsets, and implement exact forward and inverse kinematics.",
    equations: [
      {
        label: "Differential-Drive Kinematics",
        tex: String.raw`\dot{\phi}_L = \frac{v_x - \frac{L}{2}\omega}{r}, \quad \dot{\phi}_R = \frac{v_x + \frac{L}{2}\omega}{r}`,
      },
    ],
    nextLessonSlug: "pinhole-stereo-triangulation",
    sketch: {
      type: "differential-drive",
      title: "Differential-Drive Robot (L = 0.5m, r = 0.1m)",
      caption: "Hover symbols to inspect left/right wheel offsets and heading θ.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "World Frame", description: "Global inertial plane R²." },
        { id: "frame-b", symbol: "{B}", label: "Body Pose (x, y, θ)", description: "Configuration q ∈ R² × [0, 2π) at axle midpoint." },
        { id: "v-par", symbol: "v_x", label: "Forward Speed", unit: "m/s", description: "v_x = (r/2)(φ̇_R + φ̇_L)." },
        { id: "v-perp", symbol: "L", label: "Wheelbase Track", unit: "m", description: "Wheel offsets [x ± (L/2)sinθ, y ∓ (L/2)cosθ] with L = 0.5m." },
        { id: "omega", symbol: "ω", label: "Yaw Rate", unit: "rad/s", description: "ω = (r/L)(φ̇_R − φ̇_L)." },
      ],
    },
    simulation: {
      mode: "ddr-kinematics",
      title: "DDR Unicycle Command (v_x, ω) -> Wheel Rates (φ̇_L, φ̇_R)",
      description:
        "Adjust forward speed v_x and yaw rate ω to visualize turning radius R = v_x / ω and left/right wheel rates.",
      sliders: [
        { key: "vx", label: "v_x", unit: "m/s", min: 0.0, max: 1.2, step: 0.05, defaultValue: 0.2 },
        { key: "omega", label: "ω", unit: "rad/s", min: -1.0, max: 1.0, step: 0.1, defaultValue: 0.3 },
      ],
    },
    codingLab: {
      functionName: "ddr_inverse_kinematics",
      starterCode: `import numpy as np

def ddr_inverse_kinematics(v_x: float, omega: float, L: float = 0.5, r: float = 0.1) -> np.ndarray:
    """
    Map chassis (v_x, omega) to wheel angular rates [phidot_L, phidot_R].
    """
    phidot_L = (v_x - 0.5 * L * omega) / r
    phidot_R = (v_x + 0.5 * L * omega) / r
    return np.array([phidot_L, phidot_R], dtype=np.float64)

def ddr_forward_kinematics(phidot_L: float, phidot_R: float, L: float = 0.5, r: float = 0.1) -> np.ndarray:
    v_x = 0.5 * r * (phidot_L + phidot_R)
    omega = (r / L) * (phidot_R - phidot_L)
    return np.array([v_x, omega], dtype=np.float64)
`,
      params: [
        { name: "v_x", typeHint: "float (m/s)", defaultValue: "0.2" },
        { name: "omega", typeHint: "float (rad/s)", defaultValue: "0.3" },
        { name: "L", typeHint: "float (m)", defaultValue: "0.5" },
        { name: "r", typeHint: "float (m)", defaultValue: "0.1" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (v=0.2, ω=0.3)",
          inputs: { v_x: "0.2", omega: "0.3", L: "0.5", r: "0.1" },
          expectedOutput: "[1.25, 2.75]",
        },
      ],
    },
    architecture: {
      title: "DDR Odometry & Velocity Loop",
      prompt: "Wire encoders -> DDR FK -> Planner -> DDR IK -> Motors.",
      maxLatencyMs: 25,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "Wheel Encoders", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.5 },
        { id: "estimator", label: "DDR Forward Kin", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "planner", label: "RRT Path Tracker", allowedRatesHz: [10, 20], defaultRateHz: 20, computeMs: 6.0 },
        { id: "controller", label: "DDR Inverse Kin", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 1.5 },
        { id: "actuators", label: "Left/Right Motors", allowedRatesHz: [200, 500], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "DDR Kinematics Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "For L = 0.5m, r = 0.1m, v_x = 0.2 m/s, and ω = 0.3 rad/s, what is the right wheel angular velocity φ̇_R (rad/s)?",
          formula: "\\dot{\\phi}_R = \\frac{v_x + \\frac{L}{2}\\omega}{r}",
          expectedValue: 2.75,
          unit: "rad/s",
          tolerancePercent: 1,
          explanation: "(0.2 + 0.25 * 0.3) / 0.1 = 0.275 / 0.1 = 2.75 rad/s.",
        },
      ],
    },
  },
  {
    slug: "pinhole-stereo-triangulation",
    title: "2.2 Pinhole Projection, Calibration & Stereo Triangulation",
    moduleCode: "PRJ-02 // MODULE 2.2",
    track: "Differential-Drive & Stereo Vision",
    difficulty: "Medium",
    summary:
      "Project 3D camera-frame points onto a 720×540 sensor (f = 1160px, pixel pitch 6.9μm), compute Horizontal FOV, and triangulate 3D points from stereo disparity d = u_L − u_R.",
    equations: [
      {
        label: "Pinhole Projection & Stereo Depth",
        tex: String.raw`u = u_0 + f\frac{X}{Z}, \quad v = v_0 + f\frac{Y}{Z}, \quad Z = \frac{B \cdot f}{d}`,
      },
    ],
    nextLessonSlug: "sobel-conv2d-scratch",
    sketch: {
      type: "pinhole-stereo",
      title: "Pinhole Camera & Stereo Baseline Geometry",
      caption: "Hover symbols to inspect optical axis, focal length f, and baseline B.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Optical Center O_L", description: "Left camera origin." },
        { id: "frame-b", symbol: "f", label: "Focal Length", unit: "px", description: "f = 1160 px (with 6.9μm pixel pitch)." },
        { id: "v-par", symbol: "Z", label: "Depth", unit: "m", description: "Triangulated depth Z = B · f / (u_L − u_R)." },
        { id: "v-perp", symbol: "B", label: "Stereo Baseline", unit: "m", description: "Horizontal separation between left and right optical centers." },
        { id: "omega", symbol: "HFOV", label: "Horizontal FOV", unit: "deg", description: "HFOV = 2 arctan(W / (2f))." },
      ],
    },
    simulation: {
      mode: "stereo-depth",
      title: "Stereo Depth Z = B · f / d Explorer",
      description:
        "Adjust focal length f, baseline B, and disparity d to inspect non-linear depth sensitivity.",
      sliders: [
        { key: "focal", label: "f", unit: "px", min: 400, max: 1400, step: 40, defaultValue: 1160 },
        { key: "baseline", label: "B", unit: "m", min: 0.05, max: 0.4, step: 0.05, defaultValue: 0.15 },
        { key: "disparity", label: "d", unit: "px", min: 6, max: 80, step: 2, defaultValue: 24 },
      ],
    },
    codingLab: {
      functionName: "triangulate_stereo_point",
      starterCode: `import numpy as np

def project_3d_to_pixel(P_cam: np.ndarray, fx: float, fy: float, u0: float, v0: float) -> np.ndarray:
    X, Y, Z = np.asarray(P_cam, dtype=np.float64)
    u = fx * (X / Z) + u0
    v = fy * (Y / Z) + v0
    return np.array([u, v], dtype=np.float64)

def triangulate_stereo_point(u_L: float, v_L: float, u_R: float, baseline: float, f: float, u0: float, v0: float) -> np.ndarray:
    """
    Reconstruct 3D point [X, Y, Z] in left camera frame from stereo correspondence.
    """
    d = u_L - u_R
    Z = (baseline * f) / d
    X = ((u_L - u0) * Z) / f
    Y = ((v_L - v0) * Z) / f
    return np.array([X, Y, Z], dtype=np.float64)
`,
      params: [
        { name: "u_L", typeHint: "float (px)", defaultValue: "464.0" },
        { name: "v_L", typeHint: "float (px)", defaultValue: "270.0" },
        { name: "u_R", typeHint: "float (px)", defaultValue: "414.0" },
        { name: "baseline", typeHint: "float (m)", defaultValue: "0.2" },
        { name: "f", typeHint: "float (px)", defaultValue: "1000.0" },
        { name: "u0", typeHint: "float (px)", defaultValue: "364.0" },
        { name: "v0", typeHint: "float (px)", defaultValue: "270.0" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Triangulation)",
          inputs: {
            u_L: "464.0",
            v_L: "270.0",
            u_R: "414.0",
            baseline: "0.2",
            f: "1000.0",
            u0: "364.0",
            v0: "270.0",
          },
          expectedOutput: "[0.4, 0.0, 4.0]",
        },
      ],
    },
    architecture: {
      title: "Stereo Visual Odometry Pipeline",
      prompt: "Maintain 30Hz stereo disparity + pose estimation within 35ms.",
      maxLatencyMs: 35,
      minControlRateHz: 50,
      stages: [
        { id: "sensors", label: "Stereo Pair (720×540)", allowedRatesHz: [15, 30], defaultRateHz: 30, computeMs: 5.0 },
        { id: "estimator", label: "Stereo Triangulation", allowedRatesHz: [15, 30], defaultRateHz: 30, computeMs: 12.0 },
        { id: "planner", label: "Local Costmap", allowedRatesHz: [10, 20], defaultRateHz: 10, computeMs: 9.0 },
        { id: "controller", label: "DDR Controller", allowedRatesHz: [50, 100], defaultRateHz: 50, computeMs: 2.0 },
        { id: "actuators", label: "Wheel Drive", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "HFOV & Stereo Depth Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "Calculate Horizontal FOV in degrees for focal length f = 1160 px and sensor width W = 728 px.",
          formula: "\\text{HFOV} = 2 \\arctan\\left(\\frac{728}{2 \\cdot 1160}\\right) \\cdot \\frac{180}{\\pi}",
          expectedValue: 34.84,
          unit: "deg",
          tolerancePercent: 1,
          explanation: "2 * arctan(364 / 1160) * 180 / π ≈ 34.84°.",
        },
      ],
    },
  },
  {
    slug: "sobel-conv2d-scratch",
    title: "2.3 Spatial Image Gradients (Sobel) & 2D Convolution",
    moduleCode: "PRJ-02 // MODULE 2.3",
    track: "Differential-Drive & Stereo Vision",
    difficulty: "Medium",
    summary:
      "Implement zero-padded 2D convolution from scratch in NumPy, compute horizontal/vertical Sobel gradient magnitudes sqrt(I_u² + I_v²), and apply binary edge thresholding.",
    nextLessonSlug: "rrt-and-linegrid",
    sketch: {
      type: "pinhole-stereo",
      title: "Zero-Padded 2D Convolution & Sobel Gradient Kernel",
      caption: "Hover symbols to inspect image plane coordinates (u, v) and Sobel responses.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Image Origin (0,0)", description: "Top-left pixel coordinate." },
        { id: "frame-b", symbol: "K", label: "3×3 Sobel Kernel", description: "Separable derivative + smoothing filter." },
        { id: "v-par", symbol: "I_u", label: "Horizontal Gradient", description: "Vertical edge detector ∂I/∂u." },
        { id: "v-perp", symbol: "I_v", label: "Vertical Gradient", description: "Horizontal edge detector ∂I/∂v." },
        { id: "omega", symbol: "|∇I|", label: "Gradient Magnitude", description: "sqrt(I_u² + I_v²) thresholded for stereo features." },
      ],
    },
    simulation: {
      mode: "stereo-depth",
      title: "Edge Threshold & Feature Density",
      description: "Inspect how threshold and focal scale affect stereo edge response.",
      sliders: [
        { key: "focal", label: "Threshold", unit: "gx", min: 200, max: 1200, step: 50, defaultValue: 500 },
        { key: "baseline", label: "Kernel Gain", unit: "×", min: 0.05, max: 0.5, step: 0.05, defaultValue: 0.2 },
        { key: "disparity", label: "Stride", unit: "px", min: 4, max: 60, step: 4, defaultValue: 16 },
      ],
    },
    codingLab: {
      functionName: "sobel_magnitude",
      starterCode: `import numpy as np

def conv2d(image: np.ndarray, kernel: np.ndarray) -> np.ndarray:
    img = np.asarray(image, dtype=np.float64)
    ker = np.asarray(kernel, dtype=np.float64)
    kh, kw = ker.shape
    ph, pw = kh // 2, kw // 2
    padded = np.pad(img, ((ph, ph), (pw, pw)), mode="constant")
    out = np.zeros_like(img, dtype=np.float64)
    for r in range(img.shape[0]):
        for c in range(img.shape[1]):
            out[r, c] = np.sum(padded[r : r + kh, c : c + kw] * ker)
    return out

def sobel_magnitude(image: np.ndarray) -> np.ndarray:
    kx = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float64)
    ky = np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=np.float64)
    iu = conv2d(image, kx)
    iv = conv2d(image, ky)
    return np.sqrt(iu ** 2 + iv ** 2)
`,
      params: [
        {
          name: "image",
          typeHint: "np.ndarray (H, W)",
          defaultValue: "[[0, 0, 10], [0, 0, 10], [0, 0, 10]]",
        },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Vertical Step Edge)",
          inputs: { image: "[[0, 0, 10], [0, 0, 10], [0, 0, 10]]" },
          expectedOutput: "[[10.0, 30.0, 10.0], [0.0, 40.0, 0.0], [10.0, 30.0, 10.0]]",
        },
      ],
    },
    architecture: {
      title: "Edge-Based Visual Feature Pipeline",
      prompt: "Run Sobel feature extraction within 30ms vision budget.",
      maxLatencyMs: 30,
      minControlRateHz: 50,
      stages: [
        { id: "sensors", label: "Camera Frame", allowedRatesHz: [15, 30], defaultRateHz: 30, computeMs: 4.0 },
        { id: "estimator", label: "Sobel + Corner", allowedRatesHz: [15, 30], defaultRateHz: 30, computeMs: 11.0 },
        { id: "planner", label: "Obstacle Avoidance", allowedRatesHz: [10, 20], defaultRateHz: 10, computeMs: 8.0 },
        { id: "controller", label: "DDR Controller", allowedRatesHz: [50, 100], defaultRateHz: 50, computeMs: 2.0 },
        { id: "actuators", label: "Motor Drive", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Sobel Gradient Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "If I_u = 30 and I_v = 40 at a pixel, what is the Sobel gradient magnitude sqrt(I_u² + I_v²)?",
          formula: "|\\nabla I| = \\sqrt{30^2 + 40^2}",
          expectedValue: 50,
          unit: "",
          tolerancePercent: 1,
          explanation: "sqrt(900 + 1600) = sqrt(2500) = 50.",
        },
      ],
    },
  },
  {
    slug: "rrt-and-linegrid",
    title: "2.4 RRT C-Space Planning & Differentiable LineGrid",
    moduleCode: "PRJ-02 // MODULE 2.4",
    track: "Differential-Drive & Stereo Vision",
    difficulty: "Hard",
    summary:
      "Build a Rapidly-exploring Random Tree (RRT) planner with step_fraction = 0.1 and obstacle collision checks, plus a differentiable 1D LineGrid linear interpolation module trained with MSE gradient descent.",
    sketch: {
      type: "differential-drive",
      title: "RRT Expansion & Differentiable 1D LineGrid",
      caption: "Hover symbols to inspect nearest-neighbor steer step and MSE gradient.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Start q_init", description: "Root of the RRT exploration tree." },
        { id: "frame-b", symbol: "q_new", label: "Steered Node", description: "q_near + step_fraction * (q_rand − q_near)." },
        { id: "v-par", symbol: "LineGrid", label: "1D Grid Params", description: "Learnable vertex heights θ_i interpolated linearly." },
        { id: "v-perp", symbol: "∇L", label: "MSE Gradient", description: "Backprop through linear interpolation weights (1−α, α)." },
        { id: "omega", symbol: "C_free", label: "Free C-Space", description: "Collision-checked segment between q_near and q_new." },
      ],
    },
    simulation: {
      mode: "gaussian-ellipse",
      title: "C-Space Sampling & Exploration Spread",
      description: "Adjust sampling spread and steer orientation to visualize exploration coverage.",
      sliders: [
        { key: "sigmaX", label: "Explore X", unit: "m", min: 0.4, max: 2.5, step: 0.1, defaultValue: 1.5 },
        { key: "sigmaY", label: "Explore Y", unit: "m", min: 0.4, max: 2.5, step: 0.1, defaultValue: 1.1 },
        { key: "theta", label: "Bias θ", unit: "deg", min: 0, max: 180, step: 10, defaultValue: 40 },
      ],
    },
    codingLab: {
      functionName: "linegrid_step",
      starterCode: `import numpy as np

def rrt_steer(q_near: np.ndarray, q_rand: np.ndarray, step_fraction: float = 0.1) -> np.ndarray:
    qn = np.asarray(q_near, dtype=np.float64)
    qr = np.asarray(q_rand, dtype=np.float64)
    return qn + step_fraction * (qr - qn)

def linegrid_step(weights: np.ndarray, x: float, target: float, lr: float = 0.5) -> np.ndarray:
    """
    One MSE gradient-descent step on a 1D LineGrid over x in [0, N-1].
    """
    w = np.asarray(weights, dtype=np.float64).copy()
    i0 = int(np.floor(x))
    i1 = min(i0 + 1, len(w) - 1)
    alpha = x - i0
    pred = (1.0 - alpha) * w[i0] + alpha * w[i1]
    err = pred - target
    w[i0] -= lr * 2.0 * err * (1.0 - alpha)
    w[i1] -= lr * 2.0 * err * alpha
    return w
`,
      params: [
        { name: "weights", typeHint: "np.ndarray (N,)", defaultValue: "[0.0, 0.0, 0.0]" },
        { name: "x", typeHint: "float", defaultValue: "0.5" },
        { name: "target", typeHint: "float", defaultValue: "2.0" },
        { name: "lr", typeHint: "float", defaultValue: "0.5" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (MSE Step)",
          inputs: { weights: "[0.0, 0.0, 0.0]", x: "0.5", target: "2.0", lr: "0.5" },
          expectedOutput: "[1.0, 1.0, 0.0]",
        },
      ],
    },
    architecture: {
      title: "RRT + Vision Planning Stack",
      prompt: "Keep full DDR planning + control loop under 30 ms.",
      maxLatencyMs: 30,
      minControlRateHz: 50,
      stages: [
        { id: "sensors", label: "Stereo Depth", allowedRatesHz: [15, 30], defaultRateHz: 30, computeMs: 8.0 },
        { id: "estimator", label: "C-Space Map", allowedRatesHz: [15, 30], defaultRateHz: 15, computeMs: 6.0 },
        { id: "planner", label: "RRT Planner", allowedRatesHz: [5, 10, 20], defaultRateHz: 10, computeMs: 9.0 },
        { id: "controller", label: "DDR Controller", allowedRatesHz: [50, 100], defaultRateHz: 50, computeMs: 2.0 },
        { id: "actuators", label: "Wheel Drive", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "LineGrid Gradient Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "For LineGrid weights [0, 0] at x = 0.5 (α = 0.5) with target = 2.0 and MSE loss (pred − target)², what is ∂L/∂w_0?",
          formula: "\\frac{\\partial L}{\\partial w_0} = 2(\\hat{y} - y)(1 - \\alpha)",
          expectedValue: -2.0,
          unit: "",
          tolerancePercent: 1,
          explanation: "2 * (0 - 2.0) * (1 - 0.5) = -2.0.",
        },
      ],
    },
  },
];
