"use client";

import React, { useEffect, useState } from "react";
import { Reorder } from "framer-motion";
import { ArrowDown, ArrowUp, Check, GripVertical, RotateCcw } from "lucide-react";

interface LineItem {
  originalIndex: number;
  text: string;
}

interface DragDropGameProps {
  lines: string[];
  correctOrder: number[];
  initialOrder?: number[];
  onOrderChange?: (order: number[]) => void;
  onSubmit: (result: { passed: boolean; submittedCode: string; feedback: string }) => void;
}

export function DragDropGame({
  lines,
  correctOrder,
  initialOrder,
  onOrderChange,
  onSubmit,
}: DragDropGameProps) {
  const buildFromOrder = (order?: number[]): LineItem[] => {
    if (order && order.length === lines.length) {
      return order.map((originalIndex) => ({
        originalIndex,
        text: lines[originalIndex] ?? "",
      }));
    }
    return lines.map((text, originalIndex) => ({ originalIndex, text }));
  };

  const buildInitial = (): LineItem[] =>
    lines.map((text, originalIndex) => ({ originalIndex, text }));

  const [items, setItems] = useState<LineItem[]>(() =>
    buildFromOrder(initialOrder)
  );

  useEffect(() => {
    if (initialOrder && initialOrder.length === lines.length) {
      setItems(
        initialOrder.map((originalIndex) => ({
          originalIndex,
          text: lines[originalIndex] ?? "",
        }))
      );
    } else {
      setItems(lines.map((text, originalIndex) => ({ originalIndex, text })));
    }
  }, [lines, initialOrder]);

  const updateItems = (next: LineItem[]) => {
    setItems(next);
    onOrderChange?.(next.map((i) => i.originalIndex));
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    updateItems(copy);
  };

  const handleCheck = () => {
    const currentOrder = items.map((item) => item.originalIndex);
    const passed =
      currentOrder.length === correctOrder.length &&
      currentOrder.every((idx, pos) => idx === correctOrder[pos]);

    const submittedCode = items.map((i) => i.text).join("\n");
    onSubmit({
      passed,
      submittedCode,
      feedback: passed
        ? "Every line is in the exact right order!"
        : "Not quite in order yet — check which line needs to run first or stay indented.",
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Drag the code blocks (or use the ↑ / ↓ buttons) into the right order:
      </p>

      <Reorder.Group
        axis="y"
        values={items}
        onReorder={updateItems}
        className="space-y-2"
      >
        {items.map((item, idx) => (
          <Reorder.Item
            key={`${item.originalIndex}-${item.text}`}
            value={item}
            className="flex cursor-grab items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-950 px-3.5 py-2.5 text-slate-100 shadow-sm active:cursor-grabbing dark:border-slate-700"
          >
            <div className="flex items-center gap-3 overflow-x-auto">
              <GripVertical className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span className="w-5 shrink-0 text-xs font-semibold text-slate-500">
                {idx + 1}.
              </span>
              <pre className="whitespace-pre font-mono text-sm">{item.text}</pre>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveItem(idx, -1)}
                aria-label={`Move line ${idx + 1} up`}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => moveItem(idx, 1)}
                aria-label={`Move line ${idx + 1} down`}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCheck}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          Check Order
        </button>
        <button
          type="button"
          onClick={() => updateItems(buildInitial())}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
