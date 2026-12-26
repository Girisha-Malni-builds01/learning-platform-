let pyodideReadyPromise = null;

async function getPyodide() {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = (async () => {
      importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
      const pyodide = await self.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
      });
      await pyodide.loadPackage("numpy");
      return pyodide;
    })();
  }
  return pyodideReadyPromise;
}

self.onmessage = async (event) => {
  const { id, type, code, functionName, testCases } = event.data;

  if (type === "warmup") {
    try {
      await getPyodide();
      self.postMessage({ id, type: "status", status: "ready" });
    } catch (err) {
      self.postMessage({
        id,
        type: "status",
        status: "error",
        error: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  if (type === "run") {
    try {
      self.postMessage({ id, type: "status", status: "loading" });
      const pyodide = await getPyodide();
      self.postMessage({ id, type: "status", status: "running" });

      const harness = `
import json, io, sys, time, traceback
import numpy as np

_user_code = ${JSON.stringify(code)}
_fn_name = ${JSON.stringify(functionName)}
_cases = json.loads(${JSON.stringify(JSON.stringify(testCases))})

_results = []
_ns = {"np": np}

try:
    exec(_user_code, _ns)
except Exception:
    _err = traceback.format_exc()
    _results = [{
        "id": c["id"],
        "label": c["label"],
        "passed": False,
        "actual": None,
        "expected": c.get("expectedOutput", ""),
        "stdout": "",
        "error": _err,
        "runtimeMs": 0.0,
    } for c in _cases]
    _out = json.dumps({"ok": False, "results": _results})
else:
    _fn = _ns.get(_fn_name)
    if _fn is None:
        _results = [{
            "id": c["id"],
            "label": c["label"],
            "passed": False,
            "actual": None,
            "expected": c.get("expectedOutput", ""),
            "stdout": "",
            "error": f"Function '{_fn_name}' not found.",
            "runtimeMs": 0.0,
        } for c in _cases]
        _out = json.dumps({"ok": False, "results": _results})
    else:
        for _c in _cases:
            _buf = io.StringIO()
            _old_stdout = sys.stdout
            sys.stdout = _buf
            _t0 = time.perf_counter()
            try:
                _kwargs = {}
                for _k, _v in _c["inputs"].items():
                    _kwargs[_k] = eval(_v, {"np": np})
                _res = _fn(**_kwargs)
                _dt = (time.perf_counter() - _t0) * 1000.0
                _actual_arr = np.asarray(_res, dtype=np.float64)
                _exp_str = _c.get("expectedOutput", "").strip()
                if _exp_str:
                    _exp_arr = np.asarray(eval(_exp_str, {"np": np}), dtype=np.float64)
                    _passed = bool(
                        _actual_arr.shape == _exp_arr.shape
                        and np.allclose(_actual_arr, _exp_arr, atol=1e-4, rtol=1e-4)
                    )
                else:
                    _passed = True
                _results.append({
                    "id": _c["id"],
                    "label": _c["label"],
                    "passed": _passed,
                    "actual": np.round(_actual_arr, 6).tolist(),
                    "expected": _exp_str,
                    "stdout": _buf.getvalue(),
                    "error": None,
                    "runtimeMs": round(_dt, 2),
                })
            except Exception:
                _dt = (time.perf_counter() - _t0) * 1000.0
                _results.append({
                    "id": _c["id"],
                    "label": _c["label"],
                    "passed": False,
                    "actual": None,
                    "expected": _c.get("expectedOutput", ""),
                    "stdout": _buf.getvalue(),
                    "error": traceback.format_exc(),
                    "runtimeMs": round(_dt, 2),
                })
            finally:
                sys.stdout = _old_stdout
        _out = json.dumps({"ok": True, "results": _results})
_out
`;

      const rawJson = await pyodide.runPythonAsync(harness);
      const parsed = JSON.parse(rawJson);
      self.postMessage({
        id,
        type: "result",
        payload: parsed,
      });
    } catch (err) {
      self.postMessage({
        id,
        type: "error",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
};
