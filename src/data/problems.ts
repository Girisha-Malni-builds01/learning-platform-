import { Difficulty } from "./study-plans";

export interface ProblemParam {
  name: string;
  typeHint: string;
  defaultValue: string;
}

export interface TestCase {
  id: string;
  label: string;
  inputs: Record<string, string>;
  expectedOutput: string;
}

export interface ProblemDefinition {
  slug: string;
  title: string;
  track: string;
  difficulty: Difficulty;
  vizType: "rotation-3d" | "kalman-1d" | "astar-grid";
  description: string;
  formulas: { label: string; tex: string }[];
  contracts: string[];
  theory: {
    summary: string;
    keyPoints: string[];
    formulas: { label: string; tex: string }[];
  };
  solutionExplanation: string;
  solutionCode: string;
  starterCode: string;
  cppStarterCode: string;
  functionName: string;
  params: ProblemParam[];
  testCases: TestCase[];
  hints: string[];
  vizSteps: { caption: string }[];
}

export const CODING_PROBLEMS: ProblemDefinition[] = [
  {
    slug: "rodrigues-rotation-formula",
    title: "Rodrigues' Rotation Formula",
    track: "Spatial Linear Algebra",
    difficulty: "Easy",
    vizType: "rotation-3d",
    description:
      "Given a 3D vector v, a unit rotation axis k, and an angle theta (in radians), compute the rotated 3D vector v_rot using Rodrigues' rotation formula. Handle non-unit axis inputs by normalizing k internally.",
    formulas: [
      {
        label: "Skew-Symmetric Cross Matrix",
        tex: String.raw`[k]_\times = \begin{bmatrix} 0 & -k_z & k_y \\ k_z & 0 & -k_x \\ -k_y & k_x & 0 \end{bmatrix}`,
      },
      {
        label: "Rodrigues' Rotation Matrix on SO(3)",
        tex: String.raw`R(k, \theta) = I + \sin(\theta)[k]_\times + (1 - \cos(\theta))[k]_\times^2, \quad v_{\text{rot}} = R v`,
      },
    ],
    contracts: [
      "v: np.ndarray of shape (3,) representing the 3D Cartesian vector.",
      "axis: np.ndarray of shape (3,) representing the rotation axis (normalize if ||axis|| != 1).",
      "theta: float rotation angle in radians.",
      'method: str ("euler" | "quat") parameterization mode for downstream telemetry.',
      "Returns: np.ndarray of shape (3,) rounded or exact float64.",
    ],
    theory: {
      summary:
        "Rodrigues' formula is the closed-form exponential map exp([theta * k]_x) from the Lie algebra so(3) to the 3D rotation group SO(3). It avoids gimbal lock and matrix exponentiation series.",
      keyPoints: [
        "Every 3D rotation has an invariant axis k with eigenvalue 1.",
        "Decomposing v into parallel (k·v)k and orthogonal v_perp components yields a 2D rotation in the plane perpendicular to k.",
        "For small angles theta -> 0, R approaches I + theta [k]_x.",
      ],
      formulas: [
        {
          label: "Vector Decomposition Form",
          tex: String.raw`v_{\text{rot}} = v\cos\theta + (k \times v)\sin\theta + k(k \cdot v)(1 - \cos\theta)`,
        },
      ],
    },
    solutionExplanation:
      "Normalize the axis vector k, construct the 3x3 skew-symmetric matrix K, apply R = I + sin(theta)*K + (1 - cos(theta))*(K @ K), and return R @ v.",
    solutionCode: `import numpy as np

def rodrigues_rotate(v: np.ndarray, axis: np.ndarray, theta: float, method: str = "euler") -> np.ndarray:
    """
    Rotate a 3D vector v around axis by theta radians using Rodrigues' formula.
    """
    v = np.asarray(v, dtype=np.float64)
    k = np.asarray(axis, dtype=np.float64)
    norm = np.linalg.norm(k)
    if norm > 1e-12:
        k = k / norm

    kx, ky, kz = k
    K = np.array([
        [0.0, -kz, ky],
        [kz, 0.0, -kx],
        [-ky, kx, 0.0],
    ], dtype=np.float64)

    R = np.eye(3) + np.sin(theta) * K + (1.0 - np.cos(theta)) * (K @ K)
    return R @ v
`,
    starterCode: `import numpy as np

def rodrigues_rotate(v: np.ndarray, axis: np.ndarray, theta: float, method: str = "euler") -> np.ndarray:
    """
    Rotate 3D vector v around axis by theta radians.

    Args:
        v: 3D vector of shape (3,)
        axis: 3D rotation axis of shape (3,)
        theta: rotation angle in radians
        method: parameterization mode ("euler" or "quat")

    Returns:
        Rotated 3D vector as np.ndarray of shape (3,)
    """
    v = np.asarray(v, dtype=np.float64)
    k = np.asarray(axis, dtype=np.float64)
    k = k / np.linalg.norm(k)

    # TODO: Construct skew-symmetric matrix K and compute R @ v
    kx, ky, kz = k
    K = np.array([
        [0.0, -kz, ky],
        [kz, 0.0, -kx],
        [-ky, kx, 0.0],
    ], dtype=np.float64)

    R = np.eye(3) + np.sin(theta) * K + (1.0 - np.cos(theta)) * (K @ K)
    return R @ v
`,
    cppStarterCode: `#include <Eigen/Dense>
#include <cmath>

Eigen::Vector3d rodrigues_rotate(
    const Eigen::Vector3d& v,
    const Eigen::Vector3d& axis,
    double theta
) {
    Eigen::Vector3d k = axis.normalized();
    Eigen::Matrix3d K;
    K <<     0.0, -k.z(),  k.y(),
          k.z(),    0.0, -k.x(),
         -k.y(),  k.x(),    0.0;
    Eigen::Matrix3d R = Eigen::Matrix3d::Identity()
        + std::sin(theta) * K
        + (1.0 - std::cos(theta)) * (K * K);
    return R * v;
}`,
    functionName: "rodrigues_rotate",
    params: [
      { name: "v", typeHint: "np.ndarray (3,)", defaultValue: "[1.0, 0.0, 0.0]" },
      { name: "axis", typeHint: "np.ndarray (3,)", defaultValue: "[0.0, 0.0, 1.0]" },
      { name: "theta", typeHint: "float (rad)", defaultValue: "1.5707963" },
      { name: "method", typeHint: 'Literal["euler", "quat"]', defaultValue: '"euler"' },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: {
          v: "[1.0, 0.0, 0.0]",
          axis: "[0.0, 0.0, 1.0]",
          theta: "1.57079632679",
          method: '"euler"',
        },
        expectedOutput: "[0.0, 1.0, 0.0]",
      },
      {
        id: "case-2",
        label: "Case 2",
        inputs: {
          v: "[0.0, 1.0, 0.0]",
          axis: "[1.0, 0.0, 0.0]",
          theta: "3.14159265359",
          method: '"quat"',
        },
        expectedOutput: "[0.0, -1.0, 0.0]",
      },
      {
        id: "case-3",
        label: "Case 3",
        inputs: {
          v: "[1.0, 2.0, 3.0]",
          axis: "[1.0, 1.0, 1.0]",
          theta: "2.09439510239",
          method: '"euler"',
        },
        expectedOutput: "[3.0, 1.0, 2.0]",
      },
    ],
    hints: [
      "First normalize `axis` by dividing by `np.linalg.norm(axis)` so non-unit axes work.",
      "The skew-symmetric matrix K has zeros on the diagonal and (-kz, ky; kz, -kx; -ky, kx) off-diagonal.",
      "Remember that in NumPy, matrix multiplication is `@` (not `*`, which is element-wise).",
    ],
    vizSteps: [
      { caption: "Initialize world frame {W} and input vector v" },
      { caption: "Normalize rotation axis k = axis / ||axis||" },
      { caption: "Construct skew-symmetric operator [k]_x in so(3)" },
      { caption: "Compute sin(theta)[k]_x tangential displacement" },
      { caption: "Add (1 - cos(theta))[k]_x^2 centripetal term" },
      { caption: "Assemble rotation matrix R in SO(3)" },
      { caption: "Project v -> v_rot = R @ v" },
      { caption: "Verify norm preservation ||v_rot|| == ||v||" },
    ],
  },
  {
    slug: "kalman-filter-1d",
    title: "1D Linear Kalman Filter Update",
    track: "Probability & Filtering",
    difficulty: "Medium",
    vizType: "kalman-1d",
    description:
      "Given a predicted Gaussian belief N(x_pred, p_pred) and a scalar sensor measurement z with measurement variance r, compute the Kalman gain K, posterior mean x_post, and posterior variance p_post.",
    formulas: [
      {
        label: "Kalman Gain",
        tex: String.raw`K = \frac{P_{\text{pred}}}{P_{\text{pred}} + R}`,
      },
      {
        label: "Posterior Belief Update",
        tex: String.raw`\hat{x} = x_{\text{pred}} + K(z - x_{\text{pred}}), \quad P_{\text{post}} = (1 - K)P_{\text{pred}}`,
      },
    ],
    contracts: [
      "x_pred: float prior mean estimate.",
      "p_pred: float prior variance (> 0).",
      "z: float sensor observation.",
      "r: float measurement noise variance (> 0).",
      "N: int number of horizon steps for simulation trace.",
      "Returns: np.ndarray [K, x_post, p_post].",
    ],
    theory: {
      summary:
        "The 1D Kalman update multiplies two Gaussians—the motion-predicted prior and the sensor likelihood—producing a sharper posterior Gaussian whose precision is the sum of prior and measurement precisions.",
      keyPoints: [
        "When measurement noise R -> 0, Kalman gain K -> 1 and the filter trusts the sensor.",
        "When prior variance P_pred -> 0, K -> 0 and the filter trusts the prediction.",
      ],
      formulas: [
        {
          label: "Precision Form",
          tex: String.raw`P_{\text{post}}^{-1} = P_{\text{pred}}^{-1} + R^{-1}`,
        },
      ],
    },
    solutionExplanation:
      "Compute K = p_pred / (p_pred + r), update x_post = x_pred + K * (z - x_pred), and p_post = (1 - K) * p_pred.",
    solutionCode: `import numpy as np

def kalman_update(x_pred: float, p_pred: float, z: float, r: float, N: int = 10) -> np.ndarray:
    K = p_pred / (p_pred + r)
    x_post = x_pred + K * (z - x_pred)
    p_post = (1.0 - K) * p_pred
    return np.array([K, x_post, p_post], dtype=np.float64)
`,
    starterCode: `import numpy as np

def kalman_update(x_pred: float, p_pred: float, z: float, r: float, N: int = 10) -> np.ndarray:
    """
    Compute 1D Kalman filter measurement update.

    Returns:
        np.ndarray of [kalman_gain, x_post, p_post]
    """
    K = p_pred / (p_pred + r)
    x_post = x_pred + K * (z - x_pred)
    p_post = (1.0 - K) * p_pred
    return np.array([K, x_post, p_post], dtype=np.float64)
`,
    cppStarterCode: `#include <array>

std::array<double, 3> kalman_update(double x_pred, double p_pred, double z, double r) {
    double K = p_pred / (p_pred + r);
    double x_post = x_pred + K * (z - x_pred);
    double p_post = (1.0 - K) * p_pred;
    return {K, x_post, p_post};
}`,
    functionName: "kalman_update",
    params: [
      { name: "x_pred", typeHint: "float", defaultValue: "2.0" },
      { name: "p_pred", typeHint: "float", defaultValue: "1.5" },
      { name: "z", typeHint: "float", defaultValue: "3.2" },
      { name: "r", typeHint: "float", defaultValue: "0.5" },
      { name: "N", typeHint: "int", defaultValue: "10" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { x_pred: "2.0", p_pred: "1.5", z: "3.2", r: "0.5", N: "10" },
        expectedOutput: "[0.75, 2.9, 0.375]",
      },
      {
        id: "case-2",
        label: "Case 2",
        inputs: { x_pred: "0.0", p_pred: "1.0", z: "4.0", r: "1.0", N: "10" },
        expectedOutput: "[0.5, 2.0, 0.5]",
      },
      {
        id: "case-3",
        label: "Case 3",
        inputs: { x_pred: "5.0", p_pred: "0.2", z: "6.0", r: "0.8", N: "12" },
        expectedOutput: "[0.2, 5.2, 0.16]",
      },
    ],
    hints: [
      "Innovation is the residual (z - x_pred).",
      "Posterior variance shrinks: p_post = (1 - K) * p_pred.",
    ],
    vizSteps: [
      { caption: "Sample prior Gaussian belief N(x_pred, P_pred)" },
      { caption: "Receive noisy sensor observation z ~ N(x, R)" },
      { caption: "Compute innovation residual y = z - x_pred" },
      { caption: "Evaluate Kalman gain K = P_pred / (P_pred + R)" },
      { caption: "Shift posterior mean x_post = x_pred + K*y" },
      { caption: "Contract posterior covariance P_post = (1 - K)P_pred" },
      { caption: "Propagate belief across N filter iterations" },
      { caption: "Verify steady-state variance convergence" },
    ],
  },
  {
    slug: "astar-grid-planner",
    title: "Weighted A* Heuristic Evaluation",
    track: "Cracking Motion Planning",
    difficulty: "Hard",
    vizType: "astar-grid",
    description:
      "Compute the Manhattan and Euclidean weighted A* f-costs from a 2D start cell to a goal cell over an N x N occupancy grid with heuristic inflation factor k.",
    formulas: [
      {
        label: "Weighted A* Priority",
        tex: String.raw`f(n) = g(n) + w \cdot h(n), \quad h_{\text{euclid}}(n) = \|n - n_{\text{goal}}\|_2`,
      },
    ],
    contracts: [
      "start: np.ndarray [row, col]",
      "goal: np.ndarray [row, col]",
      "N: int grid dimension",
      "k: float heuristic weight",
      "Returns: np.ndarray [manhattan_dist, euclidean_dist, weighted_f].",
    ],
    theory: {
      summary:
        "Weighted A* trades strict optimality for bounded suboptimality (at most k times optimal cost) while dramatically reducing node expansions in high-dimensional configuration spaces.",
      keyPoints: [
        "When k = 1.0, A* is optimal for any admissible heuristic.",
        "When k > 1.0, search becomes greedier toward the goal.",
      ],
      formulas: [
        {
          label: "Suboptimality Bound",
          tex: String.raw`C(\text{path}) \le k \cdot C^*`,
        },
      ],
    },
    solutionExplanation:
      "Compute L1 norm and L2 norm between start and goal, then return [l1, l2, k * l2].",
    solutionCode: `import numpy as np

def astar_heuristic(start: np.ndarray, goal: np.ndarray, N: int = 10, k: float = 1.5) -> np.ndarray:
    s = np.asarray(start, dtype=np.float64)
    g = np.asarray(goal, dtype=np.float64)
    diff = np.abs(g - s)
    l1 = float(np.sum(diff))
    l2 = float(np.linalg.norm(diff))
    return np.array([l1, l2, k * l2], dtype=np.float64)
`,
    starterCode: `import numpy as np

def astar_heuristic(start: np.ndarray, goal: np.ndarray, N: int = 10, k: float = 1.5) -> np.ndarray:
    """
    Evaluate L1, L2, and weighted A* heuristic cost.
    """
    s = np.asarray(start, dtype=np.float64)
    g = np.asarray(goal, dtype=np.float64)
    diff = np.abs(g - s)
    l1 = float(np.sum(diff))
    l2 = float(np.linalg.norm(diff))
    return np.array([l1, l2, k * l2], dtype=np.float64)
`,
    cppStarterCode: `#include <array>
#include <cmath>

std::array<double, 3> astar_heuristic(double sx, double sy, double gx, double gy, double k) {
    double dx = std::abs(gx - sx);
    double dy = std::abs(gy - sy);
    double l1 = dx + dy;
    double l2 = std::sqrt(dx * dx + dy * dy);
    return {l1, l2, k * l2};
}`,
    functionName: "astar_heuristic",
    params: [
      { name: "start", typeHint: "np.ndarray (2,)", defaultValue: "[0, 0]" },
      { name: "goal", typeHint: "np.ndarray (2,)", defaultValue: "[3, 4]" },
      { name: "N", typeHint: "int", defaultValue: "10" },
      { name: "k", typeHint: "float", defaultValue: "1.5" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { start: "[0, 0]", goal: "[3, 4]", N: "10", k: "1.5" },
        expectedOutput: "[7.0, 5.0, 7.5]",
      },
      {
        id: "case-2",
        label: "Case 2",
        inputs: { start: "[1, 2]", goal: "[4, 6]", N: "10", k: "2.0" },
        expectedOutput: "[7.0, 5.0, 10.0]",
      },
      {
        id: "case-3",
        label: "Case 3",
        inputs: { start: "[0, 0]", goal: "[0, 5]", N: "10", k: "1.0" },
        expectedOutput: "[5.0, 5.0, 5.0]",
      },
    ],
    hints: [
      "Use np.sum(np.abs(goal - start)) for Manhattan distance.",
      "Use np.linalg.norm(goal - start) for Euclidean distance.",
    ],
    vizSteps: [
      { caption: "Initialize N x N occupancy grid and start cell" },
      { caption: "Push start node onto min-heap open set" },
      { caption: "Expand lowest f(n) = g(n) + k*h(n) frontier" },
      { caption: "Skip obstacle cells in C-space" },
      { caption: "Update neighbor g-costs via relaxation" },
      { caption: "Reach goal cell with bounded suboptimality" },
      { caption: "Backtrack parent pointers to extract path" },
      { caption: "Verify collision-free trajectory" },
    ],
  },
  {
    slug: "amcl-odometry-motion-model",
    title: "AMCL 01: Odometry Motion Model",
    track: "Autonomous Lidar Localization",
    difficulty: "Easy",
    vizType: "rotation-3d",
    description:
      "Predict the updated 2D robot pose (x', y', theta') from an initial pose (x, y, theta) and odometry increments (delta_rot1, delta_trans, delta_rot2).",
    formulas: [
      {
        label: "Sampled Odometry Kinematics",
        tex: String.raw`x' = x + \delta_{\text{trans}}\cos(\theta + \delta_{\text{rot1}}), \quad y' = y + \delta_{\text{trans}}\sin(\theta + \delta_{\text{rot1}}), \quad \theta' = \theta + \delta_{\text{rot1}} + \delta_{\text{rot2}}`,
      },
    ],
    contracts: [
      "pose: np.ndarray [x, y, theta]",
      "odom: np.ndarray [delta_rot1, delta_trans, delta_rot2]",
      "Returns: np.ndarray [x_new, y_new, theta_new]",
    ],
    theory: {
      summary:
        "The odometry motion model decomposes relative motion between two encoder readings into an initial rotation, a straight translation, and a final rotation.",
      keyPoints: [
        "Separating rotation and translation decouples wheel slip noise parameters.",
        "Always normalize or wrap angles cleanly when comparing headings.",
      ],
      formulas: [
        {
          label: "Heading Update",
          tex: String.raw`\theta' = \theta + \delta_{\text{rot1}} + \delta_{\text{rot2}}`,
        },
      ],
    },
    solutionExplanation:
      "Apply standard differential-drive odometry kinematics using cos/sin of (theta + delta_rot1).",
    solutionCode: `import numpy as np

def odometry_step(pose: np.ndarray, odom: np.ndarray) -> np.ndarray:
    x, y, theta = np.asarray(pose, dtype=np.float64)
    d_rot1, d_trans, d_rot2 = np.asarray(odom, dtype=np.float64)
    x_new = x + d_trans * np.cos(theta + d_rot1)
    y_new = y + d_trans * np.sin(theta + d_rot1)
    theta_new = theta + d_rot1 + d_rot2
    return np.array([x_new, y_new, theta_new], dtype=np.float64)
`,
    starterCode: `import numpy as np

def odometry_step(pose: np.ndarray, odom: np.ndarray) -> np.ndarray:
    """
    Predict next 2D pose [x, y, theta] from odometry [delta_rot1, delta_trans, delta_rot2].
    """
    x, y, theta = np.asarray(pose, dtype=np.float64)
    d_rot1, d_trans, d_rot2 = np.asarray(odom, dtype=np.float64)
    x_new = x + d_trans * np.cos(theta + d_rot1)
    y_new = y + d_trans * np.sin(theta + d_rot1)
    theta_new = theta + d_rot1 + d_rot2
    return np.array([x_new, y_new, theta_new], dtype=np.float64)
`,
    cppStarterCode: `#include <array>
#include <cmath>

std::array<double, 3> odometry_step(double x, double y, double theta, double r1, double tr, double r2) {
    return {x + tr * std::cos(theta + r1), y + tr * std::sin(theta + r1), theta + r1 + r2};
}`,
    functionName: "odometry_step",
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
      {
        id: "case-2",
        label: "Case 2",
        inputs: { pose: "[1.0, 2.0, 0.0]", odom: "[1.57079632679, 2.0, 0.0]" },
        expectedOutput: "[1.0, 4.0, 1.57079632679]",
      },
      {
        id: "case-3",
        label: "Case 3",
        inputs: { pose: "[0.0, 0.0, 1.57079632679]", odom: "[0.0, 3.0, 0.5]" },
        expectedOutput: "[0.0, 3.0, 2.07079632679]",
      },
    ],
    hints: [
      "Compute heading during translation as theta + delta_rot1.",
      "Add delta_rot2 after translation to get theta_new.",
    ],
    vizSteps: [
      { caption: "Read initial pose (x, y, theta)" },
      { caption: "Apply initial rotation delta_rot1" },
      { caption: "Translate along updated heading by delta_trans" },
      { caption: "Apply final rotation delta_rot2" },
      { caption: "Emit predicted pose" },
      { caption: "Propagate particle hypothesis" },
      { caption: "Update warehouse odometry trace" },
      { caption: "Verify pose kinematics" },
    ],
  },
  {
    slug: "amcl-lidar-likelihood-field",
    title: "AMCL 02: 2D LiDAR Likelihood Field",
    track: "Autonomous Lidar Localization",
    difficulty: "Medium",
    vizType: "kalman-1d",
    description:
      "Score a 2D LiDAR scan against a precomputed distance-to-obstacle likelihood field using a Gaussian hit model with z_hit and z_rand weights.",
    formulas: [
      {
        label: "Likelihood Field Sensor Model",
        tex: String.raw`p(z_t^k \mid x_t, m) = z_{\text{hit}} \cdot \mathcal{N}(d_k; 0, \sigma_{\text{hit}}^2) + \frac{z_{\text{rand}}}{z_{\max}}`,
      },
    ],
    contracts: [
      "dists: np.ndarray of nearest-obstacle distances for each beam",
      "sigma_hit: float standard deviation",
      "z_hit: float hit weight, z_rand: float random weight, z_max: float max range",
      "Returns: float total log-likelihood or product score",
    ],
    theory: {
      summary:
        "Likelihood fields avoid expensive ray-casting inside the particle loop by looking up precomputed Euclidean distances from scan endpoints to the nearest occupied cell.",
      keyPoints: [
        "Gaussian falloff smoothly rewards endpoints near walls.",
        "The uniform z_rand term prevents zero-likelihood collapse on dynamic obstacles.",
      ],
      formulas: [
        {
          label: "Gaussian Kernel",
          tex: String.raw`\mathcal{N}(d; 0, \sigma^2) = \frac{1}{\sqrt{2\pi\sigma^2}}\exp\left(-\frac{d^2}{2\sigma^2}\right)`,
        },
      ],
    },
    solutionExplanation:
      "Evaluate the Gaussian PDF on dists, mix with z_rand / z_max, and return the product of beam likelihoods.",
    solutionCode: `import numpy as np

def likelihood_field_score(dists: np.ndarray, sigma_hit: float = 0.2, z_hit: float = 0.9, z_rand: float = 0.1, z_max: float = 10.0) -> np.ndarray:
    d = np.asarray(dists, dtype=np.float64)
    gauss = (1.0 / (np.sqrt(2.0 * np.pi) * sigma_hit)) * np.exp(-0.5 * (d / sigma_hit) ** 2)
    p = z_hit * gauss + (z_rand / z_max)
    return np.array([float(np.prod(p))], dtype=np.float64)
`,
    starterCode: `import numpy as np

def likelihood_field_score(dists: np.ndarray, sigma_hit: float = 0.2, z_hit: float = 0.9, z_rand: float = 0.1, z_max: float = 10.0) -> np.ndarray:
    d = np.asarray(dists, dtype=np.float64)
    gauss = (1.0 / (np.sqrt(2.0 * np.pi) * sigma_hit)) * np.exp(-0.5 * (d / sigma_hit) ** 2)
    p = z_hit * gauss + (z_rand / z_max)
    return np.array([float(np.prod(p))], dtype=np.float64)
`,
    cppStarterCode: `// Likelihood field evaluation`,
    functionName: "likelihood_field_score",
    params: [
      { name: "dists", typeHint: "np.ndarray", defaultValue: "[0.0, 0.0]" },
      { name: "sigma_hit", typeHint: "float", defaultValue: "0.2" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { dists: "[0.0, 0.0]", sigma_hit: "0.2" },
        expectedOutput: "[3.258918]",
      },
      {
        id: "case-2",
        label: "Case 2",
        inputs: { dists: "[0.5, 0.5]", sigma_hit: "0.2" },
        expectedOutput: "[0.000779]",
      },
    ],
    hints: ["Multiply individual beam probabilities using np.prod(p)."],
    vizSteps: [
      { caption: "Project LiDAR endpoints into map frame" },
      { caption: "Lookup Euclidean distance transform d" },
      { caption: "Evaluate Gaussian hit kernel" },
      { caption: "Add uniform z_rand / z_max floor" },
      { caption: "Multiply beam likelihoods" },
      { caption: "Compare candidate pose scores" },
      { caption: "Reject wall-penetrating hypotheses" },
      { caption: "Emit scan match likelihood" },
    ],
  },
  {
    slug: "amcl-particle-weighting",
    title: "AMCL 03: Particle Initialization & Weighting",
    track: "Autonomous Lidar Localization",
    difficulty: "Easy",
    vizType: "kalman-1d",
    description:
      "Normalize unnormalized importance weights across N particles so they form a valid discrete probability distribution.",
    formulas: [
      {
        label: "Normalized Importance Weights",
        tex: String.raw`w_i = \frac{\tilde{w}_i}{\sum_{j=1}^{N} \tilde{w}_j}`,
      },
    ],
    contracts: [
      "weights: np.ndarray of unnormalized non-negative weights",
      "Returns: np.ndarray summing to 1.0 (or uniform 1/N if sum == 0)",
    ],
    theory: {
      summary:
        "Importance weights represent the posterior probability of each particle hypothesis given the latest LiDAR scan.",
      keyPoints: ["Guard against total weight underflow by falling back to uniform 1/N."],
      formulas: [
        {
          label: "Effective Sample Size",
          tex: String.raw`N_{\text{eff}} = \frac{1}{\sum_{i=1}^{N} w_i^2}`,
        },
      ],
    },
    solutionExplanation: "Divide weights by np.sum(weights), or return uniform weights if the sum is near zero.",
    solutionCode: `import numpy as np

def normalize_weights(weights: np.ndarray) -> np.ndarray:
    w = np.asarray(weights, dtype=np.float64)
    s = np.sum(w)
    if s <= 1e-12:
        return np.full_like(w, 1.0 / len(w))
    return w / s
`,
    starterCode: `import numpy as np

def normalize_weights(weights: np.ndarray) -> np.ndarray:
    w = np.asarray(weights, dtype=np.float64)
    s = np.sum(w)
    if s <= 1e-12:
        return np.full_like(w, 1.0 / len(w))
    return w / s
`,
    cppStarterCode: `// Normalize weights`,
    functionName: "normalize_weights",
    params: [{ name: "weights", typeHint: "np.ndarray", defaultValue: "[1.0, 2.0, 1.0]" }],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { weights: "[1.0, 2.0, 1.0]" },
        expectedOutput: "[0.25, 0.5, 0.25]",
      },
      {
        id: "case-2",
        label: "Case 2",
        inputs: { weights: "[0.0, 0.0]" },
        expectedOutput: "[0.5, 0.5]",
      },
    ],
    hints: ["Check if sum <= 1e-12 before dividing."],
    vizSteps: [
      { caption: "Initialize N uniform particles" },
      { caption: "Assign raw sensor likelihoods" },
      { caption: "Sum weights across cloud" },
      { caption: "Normalize to probability simplex" },
      { caption: "Compute effective sample size N_eff" },
      { caption: "Identify dominant pose cluster" },
      { caption: "Prepare cumulative distribution" },
      { caption: "Ready for resampling" },
    ],
  },
  {
    slug: "amcl-low-variance-resampling",
    title: "AMCL 04: Low-Variance Resampling",
    track: "Autonomous Lidar Localization",
    difficulty: "Medium",
    vizType: "kalman-1d",
    description:
      "Implement deterministic systematic (low-variance) resampling given normalized weights and a starting offset r in [0, 1/N).",
    formulas: [
      {
        label: "Systematic Sampling Comb",
        tex: String.raw`U_m = r + \frac{m - 1}{N}, \quad m = 1, \dots, N`,
      },
    ],
    contracts: [
      "weights: np.ndarray summing to 1.0",
      "r: float offset in [0, 1/N)",
      "Returns: np.ndarray of selected particle indices",
    ],
    theory: {
      summary:
        "Low-variance resampling uses a single random draw r and steps uniformly by 1/N around the CDF, running in O(N) time and preserving diversity.",
      keyPoints: ["Reduces particle deprivation compared to multinomial sampling."],
      formulas: [
        { label: "Step Size", tex: String.raw`\Delta U = \frac{1}{N}` },
      ],
    },
    solutionExplanation: "Walk the cumulative sum of weights with pointer U = r + m / N.",
    solutionCode: `import numpy as np

def low_variance_resample(weights: np.ndarray, r: float = 0.1) -> np.ndarray:
    w = np.asarray(weights, dtype=np.float64)
    n = len(w)
    indices = np.zeros(n, dtype=np.float64)
    c = w[0]
    i = 0
    for m in range(n):
        u = r + m / n
        while u > c and i < n - 1:
            i += 1
            c += w[i]
        indices[m] = i
    return indices
`,
    starterCode: `import numpy as np

def low_variance_resample(weights: np.ndarray, r: float = 0.1) -> np.ndarray:
    w = np.asarray(weights, dtype=np.float64)
    n = len(w)
    indices = np.zeros(n, dtype=np.float64)
    c = w[0]
    i = 0
    for m in range(n):
        u = r + m / n
        while u > c and i < n - 1:
            i += 1
            c += w[i]
        indices[m] = i
    return indices
`,
    cppStarterCode: `// Low variance resampling`,
    functionName: "low_variance_resample",
    params: [
      { name: "weights", typeHint: "np.ndarray", defaultValue: "[0.1, 0.7, 0.2]" },
      { name: "r", typeHint: "float", defaultValue: "0.05" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { weights: "[0.1, 0.7, 0.2]", r: "0.05" },
        expectedOutput: "[0.0, 1.0, 1.0]",
      },
    ],
    hints: ["Advance index i while u > c."],
    vizSteps: [
      { caption: "Build CDF from normalized weights" },
      { caption: "Draw initial comb offset r" },
      { caption: "Step uniformly by 1/N" },
      { caption: "Duplicate high-weight particles" },
      { caption: "Prune low-weight hypotheses" },
      { caption: "Reset weights to 1/N" },
      { caption: "Preserve pose diversity" },
      { caption: "Resampled cloud ready" },
    ],
  },
  {
    slug: "amcl-kld-adaptive",
    title: "AMCL 05: KLD-Adaptive Particle Count",
    track: "Autonomous Lidar Localization",
    difficulty: "Hard",
    vizType: "kalman-1d",
    description:
      "Compute the KLD-sampling target particle count M_chi given k occupied spatial histogram bins, quantile z, and error bound epsilon.",
    formulas: [
      {
        label: "Kullback-Leibler Bound",
        tex: String.raw`M_\chi = \frac{k - 1}{2\varepsilon}\left(1 - \frac{2}{9(k - 1)} + \sqrt{\frac{2}{9(k - 1)}} z_{1-\delta}\right)^3`,
      },
    ],
    contracts: [
      "k: int number of occupied bins (>= 2)",
      "epsilon: float KL error bound",
      "z: float normal quantile (e.g. 2.326 for 99%)",
      "Returns: np.ndarray [ceil(M_chi)]",
    ],
    theory: {
      summary:
        "KLD-sampling adapts the particle cloud size dynamically—using thousands of particles during global localization and shrinking to ~100 once converged.",
      keyPoints: ["Uses the Wilson-Hilferty approximation to the chi-square quantile."],
      formulas: [
        { label: "Minimum Clamp", tex: String.raw`N_{\text{next}} = \max(N_{\min}, \min(N_{\max}, M_\chi))` },
      ],
    },
    solutionExplanation: "Apply the Wilson-Hilferty KLD formula for k >= 2 and return np.ceil(m).",
    solutionCode: `import numpy as np

def kld_particle_count(k: int, epsilon: float = 0.05, z: float = 2.326) -> np.ndarray:
    if k <= 1:
        return np.array([1.0], dtype=np.float64)
    term = 2.0 / (9.0 * (k - 1))
    m = ((k - 1) / (2.0 * epsilon)) * np.power(1.0 - term + np.sqrt(term) * z, 3)
    return np.array([float(np.ceil(m))], dtype=np.float64)
`,
    starterCode: `import numpy as np

def kld_particle_count(k: int, epsilon: float = 0.05, z: float = 2.326) -> np.ndarray:
    if k <= 1:
        return np.array([1.0], dtype=np.float64)
    term = 2.0 / (9.0 * (k - 1))
    m = ((k - 1) / (2.0 * epsilon)) * np.power(1.0 - term + np.sqrt(term) * z, 3)
    return np.array([float(np.ceil(m))], dtype=np.float64)
`,
    cppStarterCode: `// KLD particle bound`,
    functionName: "kld_particle_count",
    params: [
      { name: "k", typeHint: "int", defaultValue: "10" },
      { name: "epsilon", typeHint: "float", defaultValue: "0.05" },
      { name: "z", typeHint: "float", defaultValue: "2.326" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { k: "10", epsilon: "0.05", z: "2.326" },
        expectedOutput: "[225.0]",
      },
    ],
    hints: ["Compute term = 2.0 / (9.0 * (k - 1)) first."],
    vizSteps: [
      { caption: "Quantize pose space into 3D grid bins" },
      { caption: "Count unique occupied bins k" },
      { caption: "Evaluate Wilson-Hilferty KLD bound" },
      { caption: "Scale down particles as k shrinks" },
      { caption: "Clamp to [N_min, N_max]" },
      { caption: "Save CPU during corridor cruising" },
      { caption: "Expand cloud on high uncertainty" },
      { caption: "Verify KLD convergence" },
    ],
  },
  {
    slug: "amcl-kidnapped-recovery",
    title: "AMCL 06: Kidnapped Robot Recovery",
    track: "Autonomous Lidar Localization",
    difficulty: "Medium",
    vizType: "kalman-1d",
    description:
      "Compute the exponential moving averages w_slow and w_fast of particle likelihoods and return the random-particle injection probability max(0, 1 - w_fast / w_slow).",
    formulas: [
      {
        label: "Augmented MCL Injection Rate",
        tex: String.raw`p_{\text{inject}} = \max\left(0,\; 1 - \frac{w_{\text{fast}}}{w_{\text{slow}}}\right)`,
      },
    ],
    contracts: [
      "w_avg: float current average particle weight",
      "w_slow: float, w_fast: float, alpha_slow: float, alpha_fast: float",
      "Returns: np.ndarray [w_slow_new, w_fast_new, p_inject]",
    ],
    theory: {
      summary:
        "When a robot is kidnapped (moved without odometry), w_fast drops sharply relative to w_slow, triggering random pose injection across free space.",
      keyPoints: ["Typically alpha_slow << alpha_fast (e.g. 0.001 vs 0.1)."],
      formulas: [
        { label: "EMA Update", tex: String.raw`w_{\text{fast}} \leftarrow w_{\text{fast}} + \alpha_{\text{fast}}(w_{\text{avg}} - w_{\text{fast}})` },
      ],
    },
    solutionExplanation: "Update both EMAs and clamp 1 - w_fast / w_slow at 0.",
    solutionCode: `import numpy as np

def kidnapped_recovery_rate(w_avg: float, w_slow: float, w_fast: float, alpha_slow: float = 0.01, alpha_fast: float = 0.2) -> np.ndarray:
    w_s = w_slow + alpha_slow * (w_avg - w_slow)
    w_f = w_fast + alpha_fast * (w_avg - w_fast)
    p_inject = max(0.0, 1.0 - (w_f / w_s)) if w_s > 1e-12 else 0.0
    return np.array([w_s, w_f, p_inject], dtype=np.float64)
`,
    starterCode: `import numpy as np

def kidnapped_recovery_rate(w_avg: float, w_slow: float, w_fast: float, alpha_slow: float = 0.01, alpha_fast: float = 0.2) -> np.ndarray:
    w_s = w_slow + alpha_slow * (w_avg - w_slow)
    w_f = w_fast + alpha_fast * (w_avg - w_fast)
    p_inject = max(0.0, 1.0 - (w_f / w_s)) if w_s > 1e-12 else 0.0
    return np.array([w_s, w_f, p_inject], dtype=np.float64)
`,
    cppStarterCode: `// Augmented MCL recovery`,
    functionName: "kidnapped_recovery_rate",
    params: [
      { name: "w_avg", typeHint: "float", defaultValue: "0.1" },
      { name: "w_slow", typeHint: "float", defaultValue: "0.8" },
      { name: "w_fast", typeHint: "float", defaultValue: "0.8" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { w_avg: "0.1", w_slow: "0.8", w_fast: "0.8" },
        expectedOutput: "[0.793, 0.66, 0.167718]",
      },
    ],
    hints: ["Clamp p_inject with max(0.0, ...)."],
    vizSteps: [
      { caption: "Monitor w_avg across scan updates" },
      { caption: "Update slow EMA w_slow" },
      { caption: "Update fast EMA w_fast" },
      { caption: "Detect sudden likelihood drop" },
      { caption: "Compute injection probability p_inject" },
      { caption: "Sample global random hypotheses" },
      { caption: "Re-acquire warehouse corridor" },
      { caption: "Resume normal tracking" },
    ],
  },
  {
    slug: "amcl-full-loop",
    title: "AMCL 07: Full AMCL Loop Assembly",
    track: "Autonomous Lidar Localization",
    difficulty: "Hard",
    vizType: "astar-grid",
    description:
      "Compute the weighted mean estimated robot pose (x_est, y_est, theta_est) from a particle cloud of shape (N, 3) and normalized weights of shape (N,).",
    formulas: [
      {
        label: "Circular Mean for Heading",
        tex: String.raw`\hat{\theta} = \operatorname{atan2}\left(\sum_{i=1}^{N} w_i \sin\theta_i,\; \sum_{i=1}^{N} w_i \cos\theta_i\right)`,
      },
    ],
    contracts: [
      "particles: np.ndarray of shape (N, 3)",
      "weights: np.ndarray of shape (N,)",
      "Returns: np.ndarray [x_est, y_est, theta_est]",
    ],
    theory: {
      summary:
        "Averaging angles directly fails across the +-pi wrap-around boundary; circular mean via atan2(sum w*sin, sum w*cos) is exact.",
      keyPoints: ["Always use circular mean for SO(2) headings."],
      formulas: [
        { label: "Cartesian Mean", tex: String.raw`\hat{x} = \sum w_i x_i, \quad \hat{y} = \sum w_i y_i` },
      ],
    },
    solutionExplanation: "Compute weighted sums for x, y, sin(theta), and cos(theta), then apply np.arctan2.",
    solutionCode: `import numpy as np

def estimate_pose(particles: np.ndarray, weights: np.ndarray) -> np.ndarray:
    p = np.asarray(particles, dtype=np.float64)
    w = np.asarray(weights, dtype=np.float64)
    w = w / np.sum(w)
    x_est = float(np.sum(w * p[:, 0]))
    y_est = float(np.sum(w * p[:, 1]))
    sin_sum = float(np.sum(w * np.sin(p[:, 2])))
    cos_sum = float(np.sum(w * np.cos(p[:, 2])))
    theta_est = float(np.arctan2(sin_sum, cos_sum))
    return np.array([x_est, y_est, theta_est], dtype=np.float64)
`,
    starterCode: `import numpy as np

def estimate_pose(particles: np.ndarray, weights: np.ndarray) -> np.ndarray:
    p = np.asarray(particles, dtype=np.float64)
    w = np.asarray(weights, dtype=np.float64)
    w = w / np.sum(w)
    x_est = float(np.sum(w * p[:, 0]))
    y_est = float(np.sum(w * p[:, 1]))
    sin_sum = float(np.sum(w * np.sin(p[:, 2])))
    cos_sum = float(np.sum(w * np.cos(p[:, 2])))
    theta_est = float(np.arctan2(sin_sum, cos_sum))
    return np.array([x_est, y_est, theta_est], dtype=np.float64)
`,
    cppStarterCode: `// Weighted circular mean pose estimation`,
    functionName: "estimate_pose",
    params: [
      { name: "particles", typeHint: "np.ndarray (N, 3)", defaultValue: "[[1.0, 2.0, 0.0], [3.0, 4.0, 0.0]]" },
      { name: "weights", typeHint: "np.ndarray (N,)", defaultValue: "[0.5, 0.5]" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { particles: "[[1.0, 2.0, 0.0], [3.0, 4.0, 0.0]]", weights: "[0.5, 0.5]" },
        expectedOutput: "[2.0, 3.0, 0.0]",
      },
    ],
    hints: ["Use np.arctan2(sin_sum, cos_sum) for theta_est."],
    vizSteps: [
      { caption: "Predict particle poses via Wheel Odom" },
      { caption: "Score against 2D LiDAR Likelihood Field" },
      { caption: "Normalize particle cloud weights" },
      { caption: "Run low-variance resampling" },
      { caption: "Adapt particle count via KLD" },
      { caption: "Check kidnapped-robot recovery trigger" },
      { caption: "Compute circular mean pose (x, y, theta)" },
      { caption: "Publish TF map -> odom" },
    ],
  },
  {
    slug: "paper-spatial-softmax",
    title: "Diffusion Policy 01: SpatialSoftmax Keypoints",
    track: "Diffusion Policy",
    difficulty: "Easy",
    vizType: "kalman-1d",
    description:
      "Extract 2D expected keypoint coordinates (u, v) from a spatial feature map of shape (H, W) using normalized SpatialSoftmax.",
    formulas: [
      {
        label: "SpatialSoftmax Expectation",
        tex: String.raw`p_{ij} = \frac{\exp(f_{ij})}{\sum_{a,b}\exp(f_{ab})}, \quad \hat{x} = \sum_{i,j} p_{ij} x_j`,
      },
    ],
    contracts: [
      "fmap: np.ndarray of shape (H, W)",
      "Returns: np.ndarray [expected_row, expected_col]",
    ],
    theory: {
      summary:
        "SpatialSoftmax converts dense convolutional feature maps into compact 2D keypoint coordinates, preserving spatial precision for visuomotor control.",
      keyPoints: ["Subtract max(fmap) before exp() for numerical stability."],
      formulas: [
        { label: "Stable Softmax", tex: String.raw`p_{ij} = \operatorname{softmax}(f - \max(f))` },
      ],
    },
    solutionExplanation: "Apply stable 2D softmax and take the expected row and column indices.",
    solutionCode: `import numpy as np

def spatial_softmax(fmap: np.ndarray) -> np.ndarray:
    f = np.asarray(fmap, dtype=np.float64)
    h, w = f.shape
    e = np.exp(f - np.max(f))
    p = e / np.sum(e)
    rows = np.arange(h, dtype=np.float64)[:, None]
    cols = np.arange(w, dtype=np.float64)[None, :]
    return np.array([float(np.sum(p * rows)), float(np.sum(p * cols))], dtype=np.float64)
`,
    starterCode: `import numpy as np

def spatial_softmax(fmap: np.ndarray) -> np.ndarray:
    f = np.asarray(fmap, dtype=np.float64)
    h, w = f.shape
    e = np.exp(f - np.max(f))
    p = e / np.sum(e)
    rows = np.arange(h, dtype=np.float64)[:, None]
    cols = np.arange(w, dtype=np.float64)[None, :]
    return np.array([float(np.sum(p * rows)), float(np.sum(p * cols))], dtype=np.float64)
`,
    cppStarterCode: `// SpatialSoftmax`,
    functionName: "spatial_softmax",
    params: [{ name: "fmap", typeHint: "np.ndarray (H, W)", defaultValue: "[[0.0, 0.0], [0.0, 10.0]]" }],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { fmap: "[[0.0, 0.0], [0.0, 10.0]]" },
        expectedOutput: "[0.999909, 0.999909]",
      },
    ],
    hints: ["Subtract np.max(f) before np.exp()."],
    vizSteps: [
      { caption: "Input ResNet feature map (H, W)" },
      { caption: "Apply numerical shift f - max(f)" },
      { caption: "Compute spatial softmax probabilities" },
      { caption: "Weight row/col coordinate grids" },
      { caption: "Sum expected keypoint (u, v)" },
      { caption: "Concatenate with proprioception" },
      { caption: "Emit observation embedding O_t" },
      { caption: "Ready for FiLM conditioning" },
    ],
  },
  {
    slug: "paper-sinusoidal-embedding",
    title: "Diffusion Policy 02: Sinusoidal Timestep Embedding",
    track: "Diffusion Policy",
    difficulty: "Easy",
    vizType: "kalman-1d",
    description:
      "Encode scalar diffusion timestep k into a D-dimensional sinusoidal embedding vector [sin(k * freq), cos(k * freq)].",
    formulas: [
      {
        label: "Sinusoidal Positional Encoding",
        tex: String.raw`\text{emb}(k) = [\sin(k \cdot \omega_0), \dots, \cos(k \cdot \omega_0), \dots], \quad \omega_i = 10000^{-2i/D}`,
      },
    ],
    contracts: [
      "k: float or int timestep",
      "dim: int embedding dimension (even)",
      "Returns: np.ndarray of shape (dim,)",
    ],
    theory: {
      summary:
        "Sinusoidal embeddings allow the 1D Temporal U-Net to distinguish noise levels across k = 0..100.",
      keyPoints: ["Log-spaced frequencies span coarse to fine denoising scales."],
      formulas: [
        { label: "Frequency Decay", tex: String.raw`\omega_i = \exp\left(-\frac{2i}{D}\ln 10000\right)` },
      ],
    },
    solutionExplanation: "Compute half = dim // 2 frequencies and concatenate sin and cos.",
    solutionCode: `import numpy as np

def timestep_embedding(k: float, dim: int = 4) -> np.ndarray:
    half = dim // 2
    freqs = np.exp(-np.log(10000.0) * np.arange(half, dtype=np.float64) / max(1, half))
    args = k * freqs
    return np.concatenate([np.sin(args), np.cos(args)])
`,
    starterCode: `import numpy as np

def timestep_embedding(k: float, dim: int = 4) -> np.ndarray:
    half = dim // 2
    freqs = np.exp(-np.log(10000.0) * np.arange(half, dtype=np.float64) / max(1, half))
    args = k * freqs
    return np.concatenate([np.sin(args), np.cos(args)])
`,
    cppStarterCode: `// Sinusoidal embedding`,
    functionName: "timestep_embedding",
    params: [
      { name: "k", typeHint: "float", defaultValue: "0.0" },
      { name: "dim", typeHint: "int", defaultValue: "4" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { k: "0.0", dim: "4" },
        expectedOutput: "[0.0, 0.0, 1.0, 1.0]",
      },
    ],
    hints: ["Concatenate np.sin(args) and np.cos(args)."],
    vizSteps: [
      { caption: "Read diffusion step k" },
      { caption: "Compute log-spaced frequencies" },
      { caption: "Evaluate sin(k * omega)" },
      { caption: "Evaluate cos(k * omega)" },
      { caption: "Concatenate embedding vector" },
      { caption: "Project via MLP" },
      { caption: "Merge with observation O_t" },
      { caption: "Feed FiLM layers" },
    ],
  },
  {
    slug: "paper-film-conditioning",
    title: "Diffusion Policy 03: FiLM Conditioning Layer",
    track: "Diffusion Policy",
    difficulty: "Medium",
    vizType: "kalman-1d",
    description:
      "Apply Feature-wise Linear Modulation (FiLM): y = gamma * x + beta given feature tensor x, scale gamma, and shift beta.",
    formulas: [
      {
        label: "FiLM Affine Modulation",
        tex: String.raw`\operatorname{FiLM}(x \mid \gamma, \beta) = \gamma \odot x + \beta`,
      },
    ],
    contracts: [
      "x: np.ndarray, gamma: np.ndarray, beta: np.ndarray",
      "Returns: np.ndarray modulated features",
    ],
    theory: {
      summary:
        "FiLM injects observation and timestep conditioning into every residual block of the 1D Temporal U-Net.",
      keyPoints: ["Element-wise scale and shift preserves temporal structure."],
      formulas: [
        { label: "Residual Modulation", tex: String.raw`h' = \gamma(c) \odot h + \beta(c)` },
      ],
    },
    solutionExplanation: "Multiply x by gamma and add beta element-wise.",
    solutionCode: `import numpy as np

def film_modulate(x: np.ndarray, gamma: np.ndarray, beta: np.ndarray) -> np.ndarray:
    return np.asarray(gamma, dtype=np.float64) * np.asarray(x, dtype=np.float64) + np.asarray(beta, dtype=np.float64)
`,
    starterCode: `import numpy as np

def film_modulate(x: np.ndarray, gamma: np.ndarray, beta: np.ndarray) -> np.ndarray:
    return np.asarray(gamma, dtype=np.float64) * np.asarray(x, dtype=np.float64) + np.asarray(beta, dtype=np.float64)
`,
    cppStarterCode: `// FiLM`,
    functionName: "film_modulate",
    params: [
      { name: "x", typeHint: "np.ndarray", defaultValue: "[1.0, 2.0]" },
      { name: "gamma", typeHint: "np.ndarray", defaultValue: "[2.0, 0.5]" },
      { name: "beta", typeHint: "np.ndarray", defaultValue: "[0.5, -1.0]" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { x: "[1.0, 2.0]", gamma: "[2.0, 0.5]", beta: "[0.5, -1.0]" },
        expectedOutput: "[2.5, 0.0]",
      },
    ],
    hints: ["Compute gamma * x + beta."],
    vizSteps: [
      { caption: "Receive U-Net hidden features x" },
      { caption: "Predict gamma and beta from [O_t, k]" },
      { caption: "Scale features gamma * x" },
      { caption: "Shift by beta" },
      { caption: "Apply Mish activation" },
      { caption: "Add skip connection" },
      { caption: "Pass to next Conv1D block" },
      { caption: "Predict noise epsilon_theta" },
    ],
  },
  {
    slug: "paper-ddpm-forward",
    title: "Diffusion Policy 04: DDPM Forward Noise",
    track: "Diffusion Policy",
    difficulty: "Medium",
    vizType: "kalman-1d",
    description:
      "Sample a noisy action x_k from clean action x_0 given cumulative alpha_bar_k and standard normal noise eps.",
    formulas: [
      {
        label: "Closed-Form Forward Diffusion",
        tex: String.raw`x_k = \sqrt{\bar{\alpha}_k}\, x_0 + \sqrt{1 - \bar{\alpha}_k}\, \varepsilon`,
      },
    ],
    contracts: [
      "x0: np.ndarray clean action, eps: np.ndarray noise, alpha_bar: float in (0, 1]",
      "Returns: np.ndarray x_k",
    ],
    theory: {
      summary:
        "Forward diffusion corrupts expert demonstrations into Gaussian noise in a single closed-form step during training.",
      keyPoints: ["Cosine schedules preserve high-frequency action details longer."],
      formulas: [
        { label: "Signal-to-Noise", tex: String.raw`\text{SNR}(k) = \frac{\bar{\alpha}_k}{1 - \bar{\alpha}_k}` },
      ],
    },
    solutionExplanation: "Compute sqrt(alpha_bar)*x0 + sqrt(1 - alpha_bar)*eps.",
    solutionCode: `import numpy as np

def ddpm_forward(x0: np.ndarray, eps: np.ndarray, alpha_bar: float) -> np.ndarray:
    return np.sqrt(alpha_bar) * np.asarray(x0, dtype=np.float64) + np.sqrt(1.0 - alpha_bar) * np.asarray(eps, dtype=np.float64)
`,
    starterCode: `import numpy as np

def ddpm_forward(x0: np.ndarray, eps: np.ndarray, alpha_bar: float) -> np.ndarray:
    return np.sqrt(alpha_bar) * np.asarray(x0, dtype=np.float64) + np.sqrt(1.0 - alpha_bar) * np.asarray(eps, dtype=np.float64)
`,
    cppStarterCode: `// DDPM forward`,
    functionName: "ddpm_forward",
    params: [
      { name: "x0", typeHint: "np.ndarray", defaultValue: "[1.0, 0.0]" },
      { name: "eps", typeHint: "np.ndarray", defaultValue: "[0.0, 1.0]" },
      { name: "alpha_bar", typeHint: "float", defaultValue: "0.64" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { x0: "[1.0, 0.0]", eps: "[0.0, 1.0]", alpha_bar: "0.64" },
        expectedOutput: "[0.8, 0.6]",
      },
    ],
    hints: ["Use np.sqrt(alpha_bar) and np.sqrt(1.0 - alpha_bar)."],
    vizSteps: [
      { caption: "Sample expert action chunk x_0" },
      { caption: "Draw Gaussian noise eps ~ N(0, I)" },
      { caption: "Lookup cosine alpha_bar_k" },
      { caption: "Scale clean signal by sqrt(alpha_bar)" },
      { caption: "Scale noise by sqrt(1 - alpha_bar)" },
      { caption: "Sum to produce noisy action x_k" },
      { caption: "Train U-Net to predict eps" },
      { caption: "Minimize MSE loss" },
    ],
  },
  {
    slug: "paper-ddpm-reverse",
    title: "Diffusion Policy 05: DDPM Reverse Denoising Step",
    track: "Diffusion Policy",
    difficulty: "Hard",
    vizType: "kalman-1d",
    description:
      "Compute the deterministic DDPM reverse mean update from x_k using predicted noise eps_pred, alpha_k, and alpha_bar_k.",
    formulas: [
      {
        label: "DDPM Reverse Mean",
        tex: String.raw`\mu_\theta(x_k, k) = \frac{1}{\sqrt{\alpha_k}}\left(x_k - \frac{1 - \alpha_k}{\sqrt{1 - \bar{\alpha}_k}}\,\varepsilon_\theta(x_k, k)\right)`,
      },
    ],
    contracts: [
      "xk: np.ndarray, eps_pred: np.ndarray, alpha: float, alpha_bar: float",
      "Returns: np.ndarray mu",
    ],
    theory: {
      summary:
        "Iterative reverse denoising refines a pure Gaussian action trajectory into a smooth, multimodal robot action sequence.",
      keyPoints: ["Naturally represents multimodal action distributions (e.g. left vs right around an obstacle)."],
      formulas: [
        { label: "Reverse Update", tex: String.raw`x_{k-1} = \mu_\theta + \sigma_k z` },
      ],
    },
    solutionExplanation: "Apply the DDPM reverse mean formula.",
    solutionCode: `import numpy as np

def ddpm_reverse_mean(xk: np.ndarray, eps_pred: np.ndarray, alpha: float, alpha_bar: float) -> np.ndarray:
    xk_arr = np.asarray(xk, dtype=np.float64)
    eps_arr = np.asarray(eps_pred, dtype=np.float64)
    coeff = (1.0 - alpha) / np.sqrt(1.0 - alpha_bar)
    return (1.0 / np.sqrt(alpha)) * (xk_arr - coeff * eps_arr)
`,
    starterCode: `import numpy as np

def ddpm_reverse_mean(xk: np.ndarray, eps_pred: np.ndarray, alpha: float, alpha_bar: float) -> np.ndarray:
    xk_arr = np.asarray(xk, dtype=np.float64)
    eps_arr = np.asarray(eps_pred, dtype=np.float64)
    coeff = (1.0 - alpha) / np.sqrt(1.0 - alpha_bar)
    return (1.0 / np.sqrt(alpha)) * (xk_arr - coeff * eps_arr)
`,
    cppStarterCode: `// DDPM reverse`,
    functionName: "ddpm_reverse_mean",
    params: [
      { name: "xk", typeHint: "np.ndarray", defaultValue: "[1.0, 2.0]" },
      { name: "eps_pred", typeHint: "np.ndarray", defaultValue: "[0.0, 0.0]" },
      { name: "alpha", typeHint: "float", defaultValue: "1.0" },
      { name: "alpha_bar", typeHint: "float", defaultValue: "0.5" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { xk: "[1.0, 2.0]", eps_pred: "[0.0, 0.0]", alpha: "1.0", alpha_bar: "0.5" },
        expectedOutput: "[1.0, 2.0]",
      },
    ],
    hints: ["Compute coeff = (1.0 - alpha) / np.sqrt(1.0 - alpha_bar)."],
    vizSteps: [
      { caption: "Start from Gaussian action x_K" },
      { caption: "Predict noise eps_theta(x_k, O_t, k)" },
      { caption: "Subtract scaled noise estimate" },
      { caption: "Rescale by 1 / sqrt(alpha_k)" },
      { caption: "Add Langevin noise for k > 1" },
      { caption: "Repeat K -> 0" },
      { caption: "Recover denoised action chunk" },
      { caption: "Verify trajectory smoothness" },
    ],
  },
  {
    slug: "paper-action-chunking",
    title: "Diffusion Policy 06: Receding-Horizon Action Chunking",
    track: "Diffusion Policy",
    difficulty: "Medium",
    vizType: "astar-grid",
    description:
      "Slice the executable action chunk A_exec of length T_a starting at observation latency offset start_idx from predicted horizon T_p.",
    formulas: [
      {
        label: "Receding Horizon Slice",
        tex: String.raw`A_{\text{exec}} = A_{\text{pred}}[\text{start} : \text{start} + T_a]`,
      },
    ],
    contracts: [
      "horizon: np.ndarray of shape (T_p, D)",
      "start_idx: int, t_a: int",
      "Returns: np.ndarray of shape (t_a, D)",
    ],
    theory: {
      summary:
        "Executing a short chunk T_a of a longer predicted horizon T_p ensures temporal consistency while allowing rapid closed-loop replanning.",
      keyPoints: ["Typical Push-T setup: T_o = 2, T_p = 16, T_a = 8."],
      formulas: [
        { label: "Horizon Hierarchy", tex: String.raw`T_a \le T_p` },
      ],
    },
    solutionExplanation: "Slice horizon[start_idx : start_idx + t_a].",
    solutionCode: `import numpy as np

def slice_action_chunk(horizon: np.ndarray, start_idx: int = 1, t_a: int = 2) -> np.ndarray:
    h = np.asarray(horizon, dtype=np.float64)
    return h[start_idx : start_idx + t_a]
`,
    starterCode: `import numpy as np

def slice_action_chunk(horizon: np.ndarray, start_idx: int = 1, t_a: int = 2) -> np.ndarray:
    h = np.asarray(horizon, dtype=np.float64)
    return h[start_idx : start_idx + t_a]
`,
    cppStarterCode: `// Action chunking`,
    functionName: "slice_action_chunk",
    params: [
      { name: "horizon", typeHint: "np.ndarray (T_p, D)", defaultValue: "[[0.0, 0.0], [1.0, 1.0], [2.0, 2.0], [3.0, 3.0]]" },
      { name: "start_idx", typeHint: "int", defaultValue: "1" },
      { name: "t_a", typeHint: "int", defaultValue: "2" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { horizon: "[[0.0, 0.0], [1.0, 1.0], [2.0, 2.0], [3.0, 3.0]]", start_idx: "1", t_a: "2" },
        expectedOutput: "[[1.0, 1.0], [2.0, 2.0]]",
      },
    ],
    hints: ["Use Python slice h[start_idx : start_idx + t_a]."],
    vizSteps: [
      { caption: "Predict full T_p=16 action horizon" },
      { caption: "Account for T_o observation latency" },
      { caption: "Slice T_a=8 executable actions" },
      { caption: "Send chunk to low-level controller" },
      { caption: "Buffer new RGB frames" },
      { caption: "Trigger next diffusion replan" },
      { caption: "Maintain smooth velocity profile" },
      { caption: "Complete receding horizon cycle" },
    ],
  },
  {
    slug: "paper-ddim-sampler",
    title: "Diffusion Policy 07: DDIM Fast Inference Sampler",
    track: "Diffusion Policy",
    difficulty: "Hard",
    vizType: "kalman-1d",
    description:
      "Compute a deterministic (eta=0) DDIM jump step from alpha_bar_t to alpha_bar_prev to enable 10Hz real-time robot control.",
    formulas: [
      {
        label: "DDIM Deterministic Update",
        tex: String.raw`x_{t-1} = \sqrt{\bar{\alpha}_{t-1}}\,\hat{x}_0 + \sqrt{1 - \bar{\alpha}_{t-1}}\,\varepsilon_\theta`,
      },
    ],
    contracts: [
      "xt: np.ndarray, eps_pred: np.ndarray, alpha_bar_t: float, alpha_bar_prev: float",
      "Returns: np.ndarray x_prev",
    ],
    theory: {
      summary:
        "DDIM skips intermediate denoising steps (e.g. 100 -> 10 steps) with minimal loss in policy success rate.",
      keyPoints: ["10x speedup unlocks 10-20Hz closed-loop manipulation."],
      formulas: [
        { label: "Predicted Clean Action", tex: String.raw`\hat{x}_0 = \frac{x_t - \sqrt{1 - \bar{\alpha}_t}\varepsilon_\theta}{\sqrt{\bar{\alpha}_t}}` },
      ],
    },
    solutionExplanation: "Predict x0_hat from xt and eps_pred, then re-noise to alpha_bar_prev.",
    solutionCode: `import numpy as np

def ddim_step(xt: np.ndarray, eps_pred: np.ndarray, alpha_bar_t: float, alpha_bar_prev: float) -> np.ndarray:
    xt_arr = np.asarray(xt, dtype=np.float64)
    eps_arr = np.asarray(eps_pred, dtype=np.float64)
    x0_hat = (xt_arr - np.sqrt(1.0 - alpha_bar_t) * eps_arr) / np.sqrt(alpha_bar_t)
    return np.sqrt(alpha_bar_prev) * x0_hat + np.sqrt(1.0 - alpha_bar_prev) * eps_arr
`,
    starterCode: `import numpy as np

def ddim_step(xt: np.ndarray, eps_pred: np.ndarray, alpha_bar_t: float, alpha_bar_prev: float) -> np.ndarray:
    xt_arr = np.asarray(xt, dtype=np.float64)
    eps_arr = np.asarray(eps_pred, dtype=np.float64)
    x0_hat = (xt_arr - np.sqrt(1.0 - alpha_bar_t) * eps_arr) / np.sqrt(alpha_bar_t)
    return np.sqrt(alpha_bar_prev) * x0_hat + np.sqrt(1.0 - alpha_bar_prev) * eps_arr
`,
    cppStarterCode: `// DDIM`,
    functionName: "ddim_step",
    params: [
      { name: "xt", typeHint: "np.ndarray", defaultValue: "[0.8, 0.6]" },
      { name: "eps_pred", typeHint: "np.ndarray", defaultValue: "[0.0, 1.0]" },
      { name: "alpha_bar_t", typeHint: "float", defaultValue: "0.64" },
      { name: "alpha_bar_prev", typeHint: "float", defaultValue: "1.0" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { xt: "[0.8, 0.6]", eps_pred: "[0.0, 1.0]", alpha_bar_t: "0.64", alpha_bar_prev: "1.0" },
        expectedOutput: "[1.0, 0.0]",
      },
    ],
    hints: ["First compute x0_hat = (xt - sqrt(1 - alpha_bar_t) * eps) / sqrt(alpha_bar_t)."],
    vizSteps: [
      { caption: "Select strided schedule [100, 90, ..., 0]" },
      { caption: "Estimate clean action x0_hat" },
      { caption: "Point direction toward x0_hat" },
      { caption: "Jump 10 steps in one forward pass" },
      { caption: "Achieve <100ms inference latency" },
      { caption: "Run at 10Hz on edge GPU" },
      { caption: "Output smooth Push-T trajectory" },
      { caption: "Verify DDIM exactness" },
    ],
  },
  {
    slug: "paper-pusht-rollout",
    title: "Diffusion Policy 08: Closed-Loop Push-T Rollout",
    track: "Diffusion Policy",
    difficulty: "Medium",
    vizType: "astar-grid",
    description:
      "Compute the Push-T alignment reward and goal error between the T-block pose (x, y, theta) and target pose (tx, ty, ttheta).",
    formulas: [
      {
        label: "Push-T Pose Error",
        tex: String.raw`e_{\text{pos}} = \|p - p_{\text{goal}}\|_2, \quad e_\theta = |\operatorname{wrap}(\theta - \theta_{\text{goal}})|`,
      },
    ],
    contracts: [
      "pose: np.ndarray [x, y, theta]",
      "target: np.ndarray [tx, ty, ttheta]",
      "Returns: np.ndarray [pos_err, angle_err]",
    ],
    theory: {
      summary:
        "Closed-loop evaluation measures how accurately the visuomotor diffusion policy pushes the T-shaped block into the target zone.",
      keyPoints: ["Success is typically >90% IoU coverage of the target T-shape."],
      formulas: [
        { label: "Angle Wrap", tex: String.raw`\operatorname{wrap}(\Delta) = \operatorname{atan2}(\sin\Delta, \cos\Delta)` },
      ],
    },
    solutionExplanation: "Compute Euclidean position error and wrapped angular difference.",
    solutionCode: `import numpy as np

def pusht_error(pose: np.ndarray, target: np.ndarray) -> np.ndarray:
    p = np.asarray(pose, dtype=np.float64)
    t = np.asarray(target, dtype=np.float64)
    pos_err = float(np.linalg.norm(p[:2] - t[:2]))
    d_theta = float(np.abs(np.arctan2(np.sin(p[2] - t[2]), np.cos(p[2] - t[2]))))
    return np.array([pos_err, d_theta], dtype=np.float64)
`,
    starterCode: `import numpy as np

def pusht_error(pose: np.ndarray, target: np.ndarray) -> np.ndarray:
    p = np.asarray(pose, dtype=np.float64)
    t = np.asarray(target, dtype=np.float64)
    pos_err = float(np.linalg.norm(p[:2] - t[:2]))
    d_theta = float(np.abs(np.arctan2(np.sin(p[2] - t[2]), np.cos(p[2] - t[2]))))
    return np.array([pos_err, d_theta], dtype=np.float64)
`,
    cppStarterCode: `// Push-T rollout metric`,
    functionName: "pusht_error",
    params: [
      { name: "pose", typeHint: "np.ndarray (3,)", defaultValue: "[0.0, 0.0, 0.0]" },
      { name: "target", typeHint: "np.ndarray (3,)", defaultValue: "[3.0, 4.0, 0.0]" },
    ],
    testCases: [
      {
        id: "case-1",
        label: "Case 1",
        inputs: { pose: "[0.0, 0.0, 0.0]", target: "[3.0, 4.0, 0.0]" },
        expectedOutput: "[5.0, 0.0]",
      },
    ],
    hints: ["Use np.arctan2(np.sin(d), np.cos(d)) to wrap angles."],
    vizSteps: [
      { caption: "Initialize MuJoCo Push-T arena" },
      { caption: "Capture RGB + end-effector state" },
      { caption: "Encode visual keypoints" },
      { caption: "Run 10-step DDIM denoising" },
      { caption: "Execute T_a=8 action chunk" },
      { caption: "Contact & rotate T-block" },
      { caption: "Evaluate target IoU & pose error" },
      { caption: "Rollout complete" },
    ],
  },
];

export function getProblemBySlug(slug: string): ProblemDefinition {
  return (
    CODING_PROBLEMS.find((p) => p.slug === slug) ?? CODING_PROBLEMS[0]
  );
}
