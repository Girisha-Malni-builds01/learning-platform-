import { LessonModule } from "@/types/curriculum";

export const PROJECT_1_LESSONS: LessonModule[] = [
  {
    slug: "warehouse-gaussian-uncertainty",
    title: "1.1 Continuous State & Bivariate Gaussian Uncertainty",
    moduleCode: "PRJ-01 // MODULE 1.1",
    track: "Warehouse Logistics 2D",
    difficulty: "Easy",
    summary:
      "Model continuous planar pose uncertainty in a 100m × 50m facility (D = [0, 100] × [0, 50]), compare finite-element grid resolution (1m vs 10cm) against N = 500 Monte Carlo particles, and evaluate bivariate Gaussian densities from scratch.",
    equations: [
      {
        label: "Multivariate Gaussian PDF",
        tex: String.raw`\mathcal{N}(x; \mu, \Sigma) = \frac{1}{\sqrt{|2\pi\Sigma|}} \exp\left(-\frac{1}{2}(x - \mu)^T \Sigma^{-1} (x - \mu)\right)`,
      },
    ],
    nextLessonSlug: "omni-drive-kinematics",
    sketch: {
      type: "ekf-covariance",
      title: "100m × 50m Warehouse Frame {W} & Correlated Covariance Σ",
      caption: "Hover symbols to inspect continuous state and covariance geometry.",
      callouts: [
        {
          id: "frame-w",
          symbol: "{W}",
          label: "Facility Origin (0, 0)",
          unit: "m",
          description: "100m × 50m warehouse domain D = [0, 100] × [0, 50].",
        },
        {
          id: "frame-b",
          symbol: "μ",
          label: "Mean State [x, y]ᵀ",
          unit: "m",
          description: "Expected planar robot position inside the warehouse.",
        },
        {
          id: "v-par",
          symbol: "Σ",
          label: "2×2 Covariance Matrix",
          unit: "m²",
          description: "Symmetric positive-definite matrix [[40, 35], [35, 40]] encoding diagonal correlation.",
        },
        {
          id: "v-perp",
          symbol: "E(x)",
          label: "Quadratic Energy",
          description: "Mahalanobis form 0.5 · (x − μ)ᵀ Σ⁻¹ (x − μ) defining concentric iso-density ellipses.",
        },
        {
          id: "omega",
          symbol: "N=500",
          label: "Monte Carlo Cloud",
          description: "Importance-sampled particle approximation independent of grid cell explosion.",
        },
      ],
    },
    simulation: {
      mode: "warehouse-gaussian",
      title: "100m × 50m Facility: Concentric Ellipses, Grid Cells & N=500 Particles",
      description:
        "Adjust mean μ = [x, y]ᵀ and covariance Σ (including off-diagonal correlation ρ·σ_x·σ_y) to inspect 1σ/2σ/3σ ellipses, 1m (5,000 cells) vs 10cm (500,000 cells) discretization, and N=500 Monte Carlo particles.",
      sliders: [
        { key: "muX", label: "μ_x", unit: "m", min: 15, max: 85, step: 1, defaultValue: 50 },
        { key: "muY", label: "μ_y", unit: "m", min: 10, max: 40, step: 1, defaultValue: 25 },
        { key: "varX", label: "Σ_xx", unit: "m²", min: 10, max: 80, step: 5, defaultValue: 40 },
        { key: "covXY", label: "Σ_xy", unit: "m²", min: 0, max: 35, step: 5, defaultValue: 35 },
      ],
    },
    codingLab: {
      functionName: "evaluate_multivariate_gaussian",
      starterCode: `import numpy as np

def evaluate_multivariate_gaussian(points: np.ndarray, mean: np.ndarray, cov: np.ndarray) -> np.ndarray:
    """
    Evaluate 2D Gaussian PDF at each row in points (M, 2) using:
      E(x) = 0.5 * (x - mu)^T Sigma^-1 (x - mu)
      k = sqrt(|2 * pi * Sigma|)
      p(x) = exp(-E(x)) / k
    """
    pts = np.atleast_2d(np.asarray(points, dtype=np.float64))
    mu = np.asarray(mean, dtype=np.float64)
    sigma = np.asarray(cov, dtype=np.float64)

    diff = pts - mu
    inv_sigma = np.linalg.inv(sigma)
    # Quadratic energy E(x) per point
    energy = 0.5 * np.sum((diff @ inv_sigma) * diff, axis=1)
    k = np.sqrt(np.linalg.det(2.0 * np.pi * sigma))
    return np.exp(-energy) / k
`,
      params: [
        { name: "points", typeHint: "np.ndarray (M, 2)", defaultValue: "[[50.0, 25.0], [55.0, 30.0]]" },
        { name: "mean", typeHint: "np.ndarray (2,)", defaultValue: "[50.0, 25.0]" },
        { name: "cov", typeHint: "np.ndarray (2, 2)", defaultValue: "[[40.0, 35.0], [35.0, 40.0]]" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Peak at μ)",
          inputs: {
            points: "[[50.0, 25.0]]",
            mean: "[50.0, 25.0]",
            cov: "[[40.0, 35.0], [35.0, 40.0]]",
          },
          expectedOutput: "[0.008203]",
        },
        {
          id: "case-2",
          label: "Case 2 (Off-mean)",
          inputs: {
            points: "[[50.0, 25.0], [55.0, 30.0]]",
            mean: "[50.0, 25.0]",
            cov: "[[40.0, 35.0], [35.0, 40.0]]",
          },
          expectedOutput: "[0.008203, 0.006118]",
        },
      ],
    },
    architecture: {
      title: "Warehouse State Representation Pipeline",
      prompt: "Verify update rates for continuous belief propagation in a 100m × 50m facility.",
      maxLatencyMs: 25,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "Sensors (RFID + Prox)", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 3.0 },
        { id: "estimator", label: "State Estimator (Gaussian/MCL)", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 5.0 },
        { id: "planner", label: "Planner (Value Policy)", allowedRatesHz: [5, 10, 20], defaultRateHz: 10, computeMs: 8.0 },
        { id: "controller", label: "Controller (Omni Jacobian)", allowedRatesHz: [50, 100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "Actuators (3-Wheel Drive)", allowedRatesHz: [100, 200, 500], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Gaussian Density & Grid Scaling Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "For a 100m × 50m warehouse, a 1m × 1m grid has 5,000 cells. When resolution increases to 10cm × 10cm (0.1m), by what factor does the total cell count increase?",
          formula: "\\text{Factor} = \\frac{100 / 0.1 \\times 50 / 0.1}{5000}",
          expectedValue: 100,
          unit: "×",
          tolerancePercent: 1,
          explanation: "Halving/dividing cell side by 10 in 2D scales area count by 10² = 100× (500,000 cells).",
        },
        {
          id: "q2",
          kind: "numerical",
          prompt:
            "Compute the peak density p(μ) = 1 / sqrt(|2πΣ|) for Σ = [[40, 35], [35, 40]] (round to 4 decimal places).",
          formula: "p(\\mu) = \\frac{1}{2\\pi \\sqrt{40^2 - 35^2}}",
          expectedValue: 0.0082,
          unit: "m⁻²",
          tolerancePercent: 1,
          explanation: "det(Σ) = 1600 - 1225 = 375. 1 / (2π * sqrt(375)) ≈ 0.008203.",
        },
      ],
    },
  },
  {
    slug: "omni-drive-kinematics",
    title: "1.2 3-Wheel Omni-Drive Kinematics & Jacobian Mapping",
    moduleCode: "PRJ-01 // MODULE 1.2",
    track: "Warehouse Logistics 2D",
    difficulty: "Medium",
    summary:
      "Decompose desired planar chassis velocity (v_x, v_y) into orthogonal steering (u_∥) and free-rolling (u_⊥) directions for a 3-wheel omnidirectional robot (R = 0.50m, r = 0.20m) at θ_i = i · 2π/3.",
    equations: [
      {
        label: "3-Wheel Omni-Drive Jacobian",
        tex: String.raw`\begin{bmatrix} \omega_1 \\ \omega_2 \\ \omega_3 \end{bmatrix} = \frac{1}{r} \begin{bmatrix} -\sin\theta_1 & \cos\theta_1 \\ -\sin\theta_2 & \cos\theta_2 \\ -\sin\theta_3 & \cos\theta_3 \end{bmatrix} \begin{bmatrix} v_x \\ v_y \end{bmatrix}`,
      },
    ],
    nextLessonSlug: "sensor-likelihood-rfid",
    sketch: {
      type: "omni-drive",
      title: "3-Wheel Omni-Drive Chassis (R = 0.50m, r = 0.20m)",
      caption: "Hover symbols to inspect wheel mounting angles θ_i = i·2π/3 and roller vectors.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Warehouse Frame", description: "Global planar reference frame." },
        { id: "frame-b", symbol: "{B}", label: "Chassis Center", description: "Robot center with radius R = 0.50m to each omni-wheel." },
        { id: "v-par", symbol: "u_∥", label: "Wheel Drive Axis", description: "Unit tangent vector [-sin(θ_i), cos(θ_i)]ᵀ driven by motor i." },
        { id: "v-perp", symbol: "u_⊥", label: "Free-Roller Axis", description: "Passive roller axis [cos(θ_i), sin(θ_i)]ᵀ allowing zero-slip lateral motion." },
        { id: "omega", symbol: "ω_i", label: "Wheel Angular Speed", unit: "rad/s", description: "Motor angular velocity ω_i = (1/r) u_∥,i · [v_x, v_y]ᵀ." },
      ],
    },
    simulation: {
      mode: "omni-wheels",
      title: "3-Wheel Omni-Drive Velocity Decomposition",
      description:
        "Adjust chassis velocity (v_x, v_y) and wheel radius r to observe the 3 wheel angular rates [ω_1, ω_2, ω_3] in real time.",
      sliders: [
        { key: "vx", label: "v_x", unit: "m/s", min: -1.5, max: 1.5, step: 0.1, defaultValue: 0.8 },
        { key: "vy", label: "v_y", unit: "m/s", min: -1.5, max: 1.5, step: 0.1, defaultValue: 0.4 },
        { key: "r", label: "r", unit: "m", min: 0.1, max: 0.35, step: 0.05, defaultValue: 0.2 },
      ],
    },
    codingLab: {
      functionName: "compute_wheel_speeds",
      starterCode: `import numpy as np

def omni_jacobian(R: float = 0.50, r: float = 0.20, num_wheels: int = 3) -> np.ndarray:
    """
    Build the (num_wheels, 2) translational Jacobian mapping [vx, vy]^T -> [w_1, ..., w_n]^T.
    Wheel i is mounted at theta_i = i * 2*pi/num_wheels with drive direction [-sin(theta_i), cos(theta_i)].
    """
    J = np.zeros((num_wheels, 2), dtype=np.float64)
    for i in range(num_wheels):
        theta = i * (2.0 * np.pi / num_wheels)
        J[i, 0] = -np.sin(theta) / r
        J[i, 1] = np.cos(theta) / r
    return J

def compute_wheel_speeds(vx: float, vy: float, R: float = 0.50, r: float = 0.20) -> np.ndarray:
    J = omni_jacobian(R=R, r=r, num_wheels=3)
    return J @ np.array([vx, vy], dtype=np.float64)
`,
      params: [
        { name: "vx", typeHint: "float (m/s)", defaultValue: "0.0" },
        { name: "vy", typeHint: "float (m/s)", defaultValue: "1.0" },
        { name: "R", typeHint: "float (m)", defaultValue: "0.50" },
        { name: "r", typeHint: "float (m)", defaultValue: "0.20" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Pure +Y)",
          inputs: { vx: "0.0", vy: "1.0", R: "0.50", r: "0.20" },
          expectedOutput: "[5.0, -2.5, -2.5]",
        },
        {
          id: "case-2",
          label: "Case 2 (Pure +X)",
          inputs: { vx: "1.0", vy: "0.0", R: "0.50", r: "0.20" },
          expectedOutput: "[0.0, -4.330127, 4.330127]",
        },
      ],
    },
    architecture: {
      title: "Omni-Drive Kinematic Control Loop",
      prompt: "Configure sensors, estimator, and 3-wheel Jacobian controller within 25 ms.",
      maxLatencyMs: 25,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "Sensors (Wheel Encoders)", allowedRatesHz: [100, 200, 500], defaultRateHz: 200, computeMs: 1.5 },
        { id: "estimator", label: "State Estimator (Odom)", allowedRatesHz: [50, 100, 200], defaultRateHz: 100, computeMs: 2.5 },
        { id: "planner", label: "Planner (Aisle Twist)", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 6.0 },
        { id: "controller", label: "Controller (Omni J)", allowedRatesHz: [100, 200, 500], defaultRateHz: 200, computeMs: 1.5 },
        { id: "actuators", label: "Actuators (3 BLDC)", allowedRatesHz: [200, 500, 1000], defaultRateHz: 500, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Omni-Drive Jacobian Verification",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "With wheel radius r = 0.20m and θ_0 = 0 rad, what is wheel 0's angular speed ω_0 (rad/s) when commanding pure lateral velocity v_y = 1.0 m/s?",
          formula: "\\omega_0 = \\frac{1}{r}(-\\sin(0)v_x + \\cos(0)v_y)",
          expectedValue: 5.0,
          unit: "rad/s",
          tolerancePercent: 1,
          explanation: "ω_0 = (1 / 0.20) * cos(0) * 1.0 = 5.0 rad/s.",
        },
      ],
    },
  },
  {
    slug: "sensor-likelihood-rfid",
    title: "1.3 Sensor Likelihood Models (Proximity SDF & RFID Beacons)",
    moduleCode: "PRJ-01 // MODULE 1.3",
    track: "Warehouse Logistics 2D",
    difficulty: "Medium",
    summary:
      "Model binary shelf-proximity sensors (ON within d_0) and 8 corner RFID range beacons (max_range = 8.0m) to construct annulus-shaped likelihood rings and out-of-range exclusion masks.",
    nextLessonSlug: "markov-vs-mcl",
    sketch: {
      type: "warehouse-rfid",
      title: "Warehouse Shelf SDF & 8-Beacon RFID Geometry",
      caption: "Hover symbols to inspect annulus likelihood rings and max_range = 8m cutoff.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Warehouse Floor", description: "4 shelf obstacle blocks with signed distance d_0." },
        { id: "frame-b", symbol: "b_i", label: "RFID Beacon", description: "Fixed corner transponder broadcasting range z = ||x − b_i|| + w_k." },
        { id: "v-par", symbol: "z", label: "Measured Range", unit: "m", description: "Noisy range reading when ||x − b_i|| ≤ 8.0m." },
        { id: "v-perp", symbol: "σ", label: "Range Std Dev", unit: "m", description: "Gaussian noise σ = 1.0m shaping annulus ring thickness." },
        { id: "omega", symbol: "R_max", label: "8.0m Range Cutoff", unit: "m", description: "Out-of-range exclusion zone when beacon returns None / no ping." },
      ],
    },
    simulation: {
      mode: "rfid-likelihood",
      title: "RFID Annulus Likelihood Ring & Out-of-Range Mask",
      description:
        "Adjust measured range z and sensor noise σ to observe the annulus probability ring around a corner RFID beacon (max_range = 8m).",
      sliders: [
        { key: "z", label: "z", unit: "m", min: 1.0, max: 8.0, step: 0.5, defaultValue: 4.0 },
        { key: "sigma", label: "σ", unit: "m", min: 0.3, max: 2.0, step: 0.1, defaultValue: 1.0 },
      ],
    },
    codingLab: {
      functionName: "rfid_range_likelihood",
      starterCode: `import numpy as np

def rfid_range_likelihood(
    grid_coords: np.ndarray,
    beacon_pos: np.ndarray,
    measured_z: float,
    sigma: float = 1.0,
    max_range: float = 8.0,
) -> np.ndarray:
    """
    Compute unnormalized Gaussian range likelihood exp(-0.5 * ((d - z) / sigma)^2)
    for grid_coords (M, 2), masked to 0.0 where true distance d > max_range.
    """
    pts = np.atleast_2d(np.asarray(grid_coords, dtype=np.float64))
    b = np.asarray(beacon_pos, dtype=np.float64)
    dists = np.linalg.norm(pts - b, axis=1)
    likelihood = np.exp(-0.5 * ((dists - measured_z) / sigma) ** 2)
    likelihood = np.where(dists <= max_range, likelihood, 0.0)
    return likelihood
`,
      params: [
        { name: "grid_coords", typeHint: "np.ndarray (M, 2)", defaultValue: "[[20.5, 7.5], [10.0, 10.0]]" },
        { name: "beacon_pos", typeHint: "np.ndarray (2,)", defaultValue: "[24.0, 10.0]" },
        { name: "measured_z", typeHint: "float (m)", defaultValue: "4.0" },
        { name: "sigma", typeHint: "float (m)", defaultValue: "1.0" },
        { name: "max_range", typeHint: "float (m)", defaultValue: "8.0" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (In & Out of Range)",
          inputs: {
            grid_coords: "[[20.5, 7.5], [10.0, 10.0]]",
            beacon_pos: "[24.0, 10.0]",
            measured_z: "4.0",
            sigma: "1.0",
            max_range: "8.0",
          },
          expectedOutput: "[0.960659, 0.0]",
        },
      ],
    },
    architecture: {
      title: "Multi-Modal Sensor Fusion Pipeline",
      prompt: "Fuse 20Hz RFID beacons and proximity switches with low latency.",
      maxLatencyMs: 25,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "Sensors (RFID + Prox)", allowedRatesHz: [10, 20, 40], defaultRateHz: 20, computeMs: 3.0 },
        { id: "estimator", label: "State Estimator (Likelihood)", allowedRatesHz: [10, 20, 40], defaultRateHz: 20, computeMs: 4.5 },
        { id: "planner", label: "Planner (Aisle)", allowedRatesHz: [10, 20], defaultRateHz: 10, computeMs: 7.0 },
        { id: "controller", label: "Controller (Omni)", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "Actuators (Drive)", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "RFID Range & Likelihood Check",
      questions: [
        {
          id: "q1",
          kind: "numerical",
          prompt:
            "Given a robot at (20.5, 7.5) and beacon at (24.0, 10.0), what is the exact Euclidean range d?",
          formula: "d = \\sqrt{(24.0 - 20.5)^2 + (10.0 - 7.5)^2}",
          expectedValue: 4.301,
          unit: "m",
          tolerancePercent: 1,
          explanation: "sqrt(3.5² + 2.5²) = sqrt(12.25 + 6.25) = sqrt(18.5) ≈ 4.301 m.",
        },
        {
          id: "q2",
          kind: "numerical",
          prompt:
            "With σ = 1.0m and measured z = 4.0m at d = 4.301m, compute the unnormalized likelihood exp(-0.5 * ((d - z)/σ)²).",
          formula: "L = \\exp\\left(-0.5 \\cdot (4.301 - 4.0)^2\\right)",
          expectedValue: 0.9557,
          unit: "",
          tolerancePercent: 1,
          explanation: "exp(-0.5 * (0.30116)²) ≈ 0.9557 (exact 0.9607 using d=4.301 -> 0.9557).",
        },
      ],
    },
  },
  {
    slug: "markov-vs-mcl",
    title: "1.4 Markov Localization vs. Monte Carlo Localization (MCL)",
    moduleCode: "PRJ-01 // MODULE 1.4",
    track: "Warehouse Logistics 2D",
    difficulty: "Hard",
    summary:
      "Implement the two-phase Bayes filter loop (prediction with σ_motion = 2.0m + measurement update) and compare against a 500-particle MCL filter with weighted resampling along a 14-step aisle trajectory.",
    equations: [
      {
        label: "Bayes Filter Prediction",
        tex: String.raw`P(X_k \mid \mathcal{Z}^{k-1}, \mathcal{U}^k) = \sum_{x_{k-1}} P(X_k \mid x_{k-1}, u_{k-1}) P(x_{k-1} \mid \mathcal{Z}^{k-1}, \mathcal{U}^{k-1})`,
      },
      {
        label: "Bayes Filter Measurement Update",
        tex: String.raw`P(X_k \mid \mathcal{Z}^k, \mathcal{U}^k) \propto L(X_k; z_k) P(X_k \mid \mathcal{Z}^{k-1}, \mathcal{U}^k)`,
      },
    ],
    nextLessonSlug: "value-iteration-smoothing",
    sketch: {
      type: "ekf-covariance",
      title: "Two-Phase Bayes Filter: Predict (σ_motion=2.0m) -> Update",
      caption: "Hover symbols to compare dense grid Markov belief vs. N=500 particles.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Aisle Trajectory", description: "14-step warehouse mission path." },
        { id: "frame-b", symbol: "bel̄", label: "Predicted Belief", description: "Motion convolution widens uncertainty by σ_motion = 2.0m." },
        { id: "v-par", symbol: "p(z|x)", label: "Sensor Likelihood", description: "Fuses proximity and RFID likelihoods to prune false modes." },
        { id: "v-perp", symbol: "w_i", label: "Importance Weight", description: "Normalized particle weight for systematic resampling." },
        { id: "omega", symbol: "N=500", label: "MCL Particle Set", description: "O(N) scaling vs O(500,000) fine grid." },
      ],
    },
    simulation: {
      mode: "mcl-particles",
      title: "MCL N=500 Particle Convergence Along Warehouse Aisle",
      description:
        "Adjust motion noise σ_motion and measurement sharpness to watch particles converge along the warehouse aisle.",
      sliders: [
        { key: "motionSigma", label: "σ_motion", unit: "m", min: 0.5, max: 4.0, step: 0.5, defaultValue: 2.0 },
        { key: "step", label: "Aisle Step", unit: "/14", min: 1, max: 14, step: 1, defaultValue: 7 },
      ],
    },
    codingLab: {
      functionName: "bayes_filter_step",
      starterCode: `import numpy as np

def bayes_filter_step(prior_belief: np.ndarray, likelihood: np.ndarray, motion_sigma: float = 2.0) -> np.ndarray:
    """
    Perform a 1D/flattened Markov Bayes filter prediction (3-tap Gaussian blur) + measurement update.
    Returns normalized posterior belief summing to 1.0.
    """
    bel = np.asarray(prior_belief, dtype=np.float64)
    lik = np.asarray(likelihood, dtype=np.float64)

    # Prediction diffusion across neighbors proportional to motion_sigma
    alpha = min(0.25, 0.05 * motion_sigma)
    bel_pred = (1.0 - 2.0 * alpha) * bel
    bel_pred[1:] += alpha * bel[:-1]
    bel_pred[:-1] += alpha * bel[1:]
    bel_pred[0] += alpha * bel[0]
    bel_pred[-1] += alpha * bel[-1]

    # Measurement update
    post = bel_pred * lik
    s = np.sum(post)
    return post / s if s > 1e-12 else np.full_like(post, 1.0 / len(post))
`,
      params: [
        { name: "prior_belief", typeHint: "np.ndarray (K,)", defaultValue: "[0.25, 0.25, 0.25, 0.25]" },
        { name: "likelihood", typeHint: "np.ndarray (K,)", defaultValue: "[0.1, 0.8, 0.1, 0.0]" },
        { name: "motion_sigma", typeHint: "float (m)", defaultValue: "2.0" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (Bayes Update)",
          inputs: {
            prior_belief: "[0.25, 0.25, 0.25, 0.25]",
            likelihood: "[0.1, 0.8, 0.1, 0.0]",
            motion_sigma: "2.0",
          },
          expectedOutput: "[0.1, 0.8, 0.1, 0.0]",
        },
      ],
    },
    architecture: {
      title: "MCL Real-Time Estimation Pipeline",
      prompt: "Keep estimator + planner within 25 ms budget.",
      maxLatencyMs: 25,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "Sensors (Prox + RFID)", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 3.0 },
        { id: "estimator", label: "State Estimator (MCL 500)", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 6.5 },
        { id: "planner", label: "Planner (Value)", allowedRatesHz: [10, 20], defaultRateHz: 10, computeMs: 7.0 },
        { id: "controller", label: "Controller (Omni)", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "Actuators (Drive)", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Markov vs. MCL Complexity Check",
      questions: [
        {
          id: "q1",
          kind: "mcq",
          prompt: "Why does MCL outperform fine-grid Markov localization in large 100m × 50m warehouses?",
          options: [
            { id: "a", label: "MCL concentrates compute on high-likelihood regions instead of updating 500,000 empty cells" },
            { id: "b", label: "MCL requires zero motion model" },
            { id: "c", label: "MCL never suffers from particle deprivation" },
          ],
          correctOptionId: "a",
          explanation: "Monte Carlo sampling scales with N=500 particles rather than spatial grid volume.",
        },
      ],
    },
  },
  {
    slug: "value-iteration-smoothing",
    title: "1.5 2D Value Iteration & Linear Factor-Graph Smoothing",
    moduleCode: "PRJ-01 // MODULE 1.5",
    track: "Warehouse Logistics 2D",
    difficulty: "Hard",
    summary:
      "Solve optimal 2D warehouse navigation via discounted Value Iteration (γ = 0.975, +100 goal reward at (35, 50), -50 shelf penalty) until error < 1e-5, and smooth trajectories with sparse normal equations.",
    equations: [
      {
        label: "Sparse Normal Equations",
        tex: String.raw`X^* = \arg\min_X \frac{1}{2}\|AX - b\|^2 = (A^T A)^{-1} A^T b`,
      },
    ],
    sketch: {
      type: "warehouse-rfid",
      title: "Value Function V*(x,y) & Linear Factor-Graph Smoothing",
      caption: "Hover symbols to inspect Bellman backup and normal-equations smoothing.",
      callouts: [
        { id: "frame-w", symbol: "{W}", label: "Goal (35, 50)", description: "Terminal +100 reward state in the warehouse." },
        { id: "frame-b", symbol: "γ", label: "Discount Factor", description: "γ = 0.975 prioritizes shortest-time paths." },
        { id: "v-par", symbol: "V(s)", label: "Bellman Value", description: "V_{k+1}(s) = R(s) + γ max_a V_k(s')." },
        { id: "v-perp", symbol: "X*", label: "Smoothed Trajectory", description: "Least-squares solution (AᵀA)⁻¹Aᵀb balancing odometry & GPS/RFID." },
        { id: "omega", symbol: "-50", label: "Shelf Penalty", description: "Proximity cost around the 4 warehouse shelf blocks." },
      ],
    },
    simulation: {
      mode: "rfid-likelihood",
      title: "Bellman Discount γ & Shelf Penalty Horizon",
      description: "Adjust effective range and penalty spread to inspect smooth cost-to-go gradients.",
      sliders: [
        { key: "z", label: "Goal Pull", unit: "m", min: 1.0, max: 8.0, step: 0.5, defaultValue: 5.0 },
        { key: "sigma", label: "Shelf Margin", unit: "m", min: 0.4, max: 2.0, step: 0.1, defaultValue: 1.0 },
      ],
    },
    codingLab: {
      functionName: "solve_normal_equations",
      starterCode: `import numpy as np

def solve_normal_equations(A: np.ndarray, b: np.ndarray) -> np.ndarray:
    """
    Solve linear factor-graph smoothing X* = (A^T A)^-1 A^T b.
    """
    A_mat = np.asarray(A, dtype=np.float64)
    b_vec = np.asarray(b, dtype=np.float64)
    return np.linalg.inv(A_mat.T @ A_mat) @ (A_mat.T @ b_vec)
`,
      params: [
        { name: "A", typeHint: "np.ndarray (M, N)", defaultValue: "[[1.0, 0.0], [0.0, 1.0], [1.0, -1.0]]" },
        { name: "b", typeHint: "np.ndarray (M,)", defaultValue: "[2.0, 4.0, -1.0]" },
      ],
      testCases: [
        {
          id: "case-1",
          label: "Case 1 (2-Node Graph)",
          inputs: {
            A: "[[1.0, 0.0], [0.0, 1.0], [1.0, -1.0]]",
            b: "[2.0, 4.0, -1.0]",
          },
          expectedOutput: "[2.333333, 3.666667]",
        },
      ],
    },
    architecture: {
      title: "Full Warehouse Autonomy Stack",
      prompt: "Connect Proximity + RFID -> Particle Filter -> Value Policy -> Omni-Jacobian.",
      maxLatencyMs: 25,
      minControlRateHz: 100,
      stages: [
        { id: "sensors", label: "Proximity + RFID", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 3.0 },
        { id: "estimator", label: "Particle Filter", allowedRatesHz: [10, 20, 50], defaultRateHz: 20, computeMs: 5.5 },
        { id: "planner", label: "Value Policy", allowedRatesHz: [10, 20], defaultRateHz: 10, computeMs: 7.0 },
        { id: "controller", label: "Omni-Jacobian", allowedRatesHz: [100, 200], defaultRateHz: 100, computeMs: 2.0 },
        { id: "actuators", label: "3-Wheel Drive", allowedRatesHz: [100, 200], defaultRateHz: 200, computeMs: 1.0 },
      ],
    },
    quiz: {
      title: "Value Iteration & Measurement Pruning Check",
      questions: [
        {
          id: "q1",
          kind: "mcq",
          prompt: "Why do frequent sensor measurement updates speed up grid pruning and localization convergence?",
          options: [
            { id: "a", label: "Multiplying by sharp likelihoods collapses probability mass on inconsistent poses to near-zero" },
            { id: "b", label: "Measurement updates increase motion noise σ_motion" },
            { id: "c", label: "Measurement updates remove the need for a map" },
          ],
          correctOptionId: "a",
          explanation: "Likelihood multiplication zeroes out hypotheses that contradict RFID/proximity readings, rapidly pruning the state space.",
        },
      ],
    },
  },
];
