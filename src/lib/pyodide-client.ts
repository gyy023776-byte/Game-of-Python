import { FriendlyPythonError, translatePythonError } from "./python-errors";
import { TestCaseSpec } from "./sample-lessons";

export interface PythonExecutionResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  friendlyError: FriendlyPythonError | null;
}

export interface TestCaseResult {
  description: string;
  passed: boolean;
  expectedOutput: string;
  actualOutput: string;
  friendlyError: FriendlyPythonError | null;
}

const DEFAULT_TIMEOUT_MS = 3000;

class PyodideWorkerManager {
  private worker: Worker | null = null;
  private reqCounter = 0;

  private getOrCreateWorker(): Worker {
    if (typeof window === "undefined") {
      throw new Error("Pyodide can only run in the browser.");
    }
    if (!this.worker) {
      this.worker = new Worker("/workers/pyodide-worker.js");
    }
    return this.worker;
  }

  private resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  async warmup(timeoutMs = 20000): Promise<boolean> {
    const worker = this.getOrCreateWorker();
    const id = ++this.reqCounter;

    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        resolve(false);
      }, timeoutMs);

      const handleMessage = (event: MessageEvent) => {
        if (event.data?.id !== id) return;
        window.clearTimeout(timer);
        worker.removeEventListener("message", handleMessage);
        resolve(Boolean(event.data?.ok));
      };

      worker.addEventListener("message", handleMessage);
      worker.postMessage({ id, type: "init" });
    });
  }

  async runCode(
    code: string,
    stdin = "",
    timeoutMs = DEFAULT_TIMEOUT_MS
  ): Promise<PythonExecutionResult> {
    const worker = this.getOrCreateWorker();
    const id = ++this.reqCounter;

    return new Promise((resolve) => {
      let settled = false;

      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        worker.removeEventListener("message", handleMessage);
        worker.removeEventListener("error", handleError);
        this.resetWorker();
        resolve({
          ok: false,
          stdout: "",
          stderr: "",
          timedOut: true,
          friendlyError: translatePythonError(
            "TimeoutError",
            "Execution exceeded 3 seconds",
            null
          ),
        });
      }, timeoutMs);

      const handleMessage = (event: MessageEvent) => {
        if (event.data?.id !== id || settled) return;
        settled = true;
        window.clearTimeout(timer);
        worker.removeEventListener("message", handleMessage);
        worker.removeEventListener("error", handleError);

        const data = event.data;
        const ok = Boolean(data.ok);
        resolve({
          ok,
          stdout: String(data.stdout ?? ""),
          stderr: String(data.stderr ?? ""),
          timedOut: false,
          friendlyError: ok
            ? null
            : translatePythonError(
                data.errorType,
                data.errorMessage,
                data.lineNumber
              ),
        });
      };

      const handleError = (err: ErrorEvent) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        worker.removeEventListener("message", handleMessage);
        worker.removeEventListener("error", handleError);
        this.resetWorker();
        resolve({
          ok: false,
          stdout: "",
          stderr: "",
          timedOut: false,
          friendlyError: translatePythonError("RuntimeError", err.message, null),
        });
      };

      worker.addEventListener("message", handleMessage);
      worker.addEventListener("error", handleError);
      worker.postMessage({ id, type: "run", code, stdin });
    });
  }

  async runTestCases(
    code: string,
    testCases: TestCaseSpec[]
  ): Promise<{
    allPassed: boolean;
    results: TestCaseResult[];
    lastExecution: PythonExecutionResult | null;
  }> {
    const results: TestCaseResult[] = [];
    let lastExecution: PythonExecutionResult | null = null;

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const exec = await this.runCode(code, tc.input);
      lastExecution = exec;
      const actualNorm = normalizeOutput(exec.stdout);
      const expectedNorm = normalizeOutput(tc.expectedOutput);
      const passed = exec.ok && actualNorm === expectedNorm;

      results.push({
        description: tc.description || `Test case ${i + 1}`,
        passed,
        expectedOutput: expectedNorm,
        actualOutput: actualNorm,
        friendlyError: exec.friendlyError,
      });

      if (exec.timedOut) break;
    }

    return {
      allPassed: results.length === testCases.length && results.every((r) => r.passed),
      results,
      lastExecution,
    };
  }
}

export function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

export const pyodideRunner = new PyodideWorkerManager();
