"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Loader2,
  PawPrint,
  Play,
  ShoppingCart,
  Terminal,
  XCircle,
} from "lucide-react";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { TestCaseResult, pyodideRunner } from "@/lib/pyodide-client";
import { FriendlyPythonError } from "@/lib/python-errors";
import { TestCaseSpec } from "@/lib/sample-lessons";

interface CodeChallengeGameProps {
  starterCode: string;
  initialCode?: string;
  testCases: TestCaseSpec[];
  adventureTheme?: "robot-treasure" | "shop-cart" | "pet-builder";
  adventureGoal?: string;
  externalCodeOverride?: string | null;
  onCodeChange?: (code: string) => void;
  onSubmit: (result: {
    passed: boolean;
    submittedCode: string;
    feedback: string;
    errorDetail?: string;
  }) => void;
}

export function CodeChallengeGame({
  starterCode,
  initialCode,
  testCases,
  adventureTheme,
  adventureGoal,
  externalCodeOverride,
  onCodeChange,
  onSubmit,
}: CodeChallengeGameProps) {
  const [code, setCode] = useState(initialCode ?? starterCode);
  const [running, setRunning] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [stdout, setStdout] = useState<string>("");
  const [friendlyError, setFriendlyError] = useState<FriendlyPythonError | null>(
    null
  );
  const [testResults, setTestResults] = useState<TestCaseResult[]>([]);

  useEffect(() => {
    setCode(initialCode ?? starterCode);
    setStdout("");
    setFriendlyError(null);
    setTestResults([]);
  }, [starterCode, initialCode]);

  useEffect(() => {
    if (externalCodeOverride) {
      setCode(externalCodeOverride);
    }
  }, [externalCodeOverride]);

  useEffect(() => {
    // Warm up Pyodide lazily only when a coding game mounts
    setInitializing(true);
    pyodideRunner
      .warmup()
      .catch(() => false)
      .finally(() => setInitializing(false));
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setFriendlyError(null);

    try {
      const { allPassed, results, lastExecution } =
        await pyodideRunner.runTestCases(code, testCases);

      setTestResults(results);
      setStdout(lastExecution?.stdout ?? "");
      setFriendlyError(lastExecution?.friendlyError ?? null);

      if (allPassed) {
        onSubmit({
          passed: true,
          submittedCode: code,
          feedback: "All test cases passed! Your Python code works cleanly.",
        });
      } else if (lastExecution?.friendlyError) {
        onSubmit({
          passed: false,
          submittedCode: code,
          feedback: `${lastExecution.friendlyError.title}: ${lastExecution.friendlyError.explanation}`,
          errorDetail: lastExecution.friendlyError.suggestion,
        });
      } else {
        const failed = results.find((r) => !r.passed);
        onSubmit({
          passed: false,
          submittedCode: code,
          feedback: failed
            ? `Expected "${failed.expectedOutput}", but got "${failed.actualOutput || "(nothing)"}".`
            : "Output didn't match the expected test cases yet.",
        });
      }
    } finally {
      setRunning(false);
    }
  };

  // Visual state for Mini Adventures
  const moveSteps = stdout
    .split("\n")
    .filter((line) => line.trim() === "MOVE").length;
  const reachedTreasure = stdout.includes("TREASURE");
  const cartLines = stdout
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && Number.isNaN(Number(l)));

  return (
    <div className="space-y-4">
      {adventureTheme === "robot-treasure" && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-800 dark:bg-sky-950/40">
          <div className="flex items-center justify-between text-xs font-bold text-sky-900 dark:text-sky-200">
            <span className="flex items-center gap-1.5">
              <Bot className="h-4 w-4" aria-hidden="true" />
              Robot Treasure Adventure
            </span>
            <span>{adventureGoal}</span>
          </div>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((tile) => {
              const robotPos = Math.min(4, moveSteps);
              const isRobotHere = tile === robotPos;
              const isTreasure = tile === 4;
              return (
                <div
                  key={tile}
                  className={`flex h-12 items-center justify-center rounded-lg border text-sm font-bold ${
                    isTreasure && reachedTreasure
                      ? "border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200"
                      : "border-sky-200 bg-white dark:border-sky-800 dark:bg-slate-900"
                  }`}
                >
                  {isRobotHere && isTreasure && reachedTreasure
                    ? "🤖🏆"
                    : isRobotHere
                      ? "🤖"
                      : isTreasure
                        ? "🏆"
                        : "·"}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {adventureTheme === "shop-cart" && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800 dark:bg-teal-950/40">
          <div className="flex items-center justify-between text-xs font-bold text-teal-900 dark:text-teal-200">
            <span className="flex items-center gap-1.5">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              Shop Cart Checkout
            </span>
            <span>{adventureGoal}</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {cartLines.length > 0 ? (
              cartLines.map((item, i) => (
                <span
                  key={`${item}-${i}`}
                  className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-900 shadow-sm dark:bg-slate-900 dark:text-teal-200"
                >
                  🛒 {item}
                </span>
              ))
            ) : (
              <span className="text-xs text-teal-800/80 dark:text-teal-300/80">
                Run your code to scan items into the cart!
              </span>
            )}
          </div>
        </div>
      )}

      {adventureTheme === "pet-builder" && (
        <div className="rounded-xl border border-purple-200 bg-purple-50/70 p-4 dark:border-purple-800 dark:bg-purple-950/40">
          <div className="flex items-center justify-between text-xs font-bold text-purple-900 dark:text-purple-200">
            <span className="flex items-center gap-1.5">
              <PawPrint className="h-4 w-4" aria-hidden="true" />
              Pet Class Builder
            </span>
            <span>{adventureGoal}</span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {stdout.trim() ? (
              stdout
                .trim()
                .split("\n")
                .map((line, i) => (
                  <span
                    key={`${line}-${i}`}
                    className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-purple-900 shadow-sm dark:bg-slate-900 dark:text-purple-200"
                  >
                    🐾 {line}
                  </span>
                ))
            ) : (
              <span className="text-xs text-purple-800/80 dark:text-purple-300/80">
                Build your Pet class and run code to bring your pet to life!
              </span>
            )}
          </div>
        </div>
      )}

      <CodeEditor
        value={code}
        onChange={(next) => {
          setCode(next);
          onCodeChange?.(next);
        }}
        onReset={() => {
          setCode(starterCode);
          onCodeChange?.(starterCode);
          setStdout("");
          setFriendlyError(null);
          setTestResults([]);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={running}
          onClick={handleRun}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          {running ? "Running Python..." : "Run Code"}
        </button>

        {initializing && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Warming up browser Python engine...
          </span>
        )}
      </div>

      {/* Console Output */}
      {(stdout || testResults.length > 0) && (
        <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 text-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Program Output
          </div>
          <pre className="mt-2 whitespace-pre-wrap font-mono text-sm text-emerald-300">
            {stdout || "(no output yet)"}
          </pre>
        </div>
      )}

      {/* Friendly Plain-English Error */}
      {friendlyError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-100"
        >
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{friendlyError.title}</span>
          </div>
          <p className="mt-1">{friendlyError.explanation}</p>
          <p className="mt-1.5 text-xs font-semibold">
            Tip: {friendlyError.suggestion}
          </p>
        </div>
      )}

      {/* Test Case Checklist */}
      {testResults.length > 0 && (
        <div className="space-y-1.5">
          {testResults.map((tr, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium ${
                tr.passed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                  : "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
              }`}
            >
              <span className="flex items-center gap-1.5">
                {tr.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {tr.description}
              </span>
              <span className="font-mono">
                {tr.passed ? "PASS" : `Expected: ${tr.expectedOutput.replace(/\n/g, " / ")}`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
