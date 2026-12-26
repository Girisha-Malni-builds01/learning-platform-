import { TestCase } from "@/data/problems";

export interface TestCaseResult {
  id: string;
  label: string;
  passed: boolean;
  actual: number[] | null;
  expected: string;
  stdout: string;
  error: string | null;
  runtimeMs: number;
}

export type PyodideStatus = "idle" | "loading" | "ready" | "running" | "error";

export interface RunExecutionResponse {
  ok: boolean;
  results: TestCaseResult[];
}

class PyodideWorkerClient {
  private worker: Worker | null = null;
  private pending = new Map<
    string,
    {
      resolve: (val: RunExecutionResponse) => void;
      reject: (err: Error) => void;
      onStatus?: (status: PyodideStatus) => void;
    }
  >();

  private ensureWorker(): Worker {
    if (typeof window === "undefined") {
      throw new Error("Pyodide worker can only run in the browser.");
    }
    if (!this.worker) {
      this.worker = new Worker("/workers/pyodide-worker.js");
      this.worker.onmessage = (event) => {
        const { id, type, status, payload, error } = event.data;
        const entry = this.pending.get(id);
        if (!entry) return;

        if (type === "status") {
          entry.onStatus?.(status);
          return;
        }
        if (type === "result") {
          this.pending.delete(id);
          entry.resolve(payload);
          return;
        }
        if (type === "error") {
          this.pending.delete(id);
          entry.reject(new Error(error || "Pyodide execution failed"));
        }
      };
      this.worker.onerror = (err) => {
        for (const [, entry] of this.pending) {
          entry.reject(new Error(err.message || "Worker error"));
        }
        this.pending.clear();
      };
    }
    return this.worker;
  }

  runCode(params: {
    code: string;
    functionName: string;
    testCases: TestCase[];
    onStatus?: (status: PyodideStatus) => void;
  }): Promise<RunExecutionResponse> {
    const worker = this.ensureWorker();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    return new Promise((resolve, reject) => {
      this.pending.set(id, {
        resolve,
        reject,
        onStatus: params.onStatus,
      });
      worker.postMessage({
        id,
        type: "run",
        code: params.code,
        functionName: params.functionName,
        testCases: params.testCases,
      });
    });
  }
}

export const pyodideRunner = new PyodideWorkerClient();
