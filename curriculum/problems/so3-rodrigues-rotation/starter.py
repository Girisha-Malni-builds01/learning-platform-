import numpy as np

def rodrigues_rotate(v: np.ndarray, axis: np.ndarray, theta: float, method: str = "euler") -> np.ndarray:
    """
    Rotate 3D vector v around axis by theta radians using Rodrigues' formula.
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
