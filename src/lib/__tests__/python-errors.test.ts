import { describe, expect, it } from "vitest";
import { translatePythonError } from "@/lib/python-errors";

describe("translatePythonError", () => {
  it("explains TimeoutError as a friendly infinite-loop check", () => {
    const res = translatePythonError("TimeoutError", "Execution exceeded 3 seconds", null);
    expect(res.title).toContain("Took too long");
    expect(res.explanation.toLowerCase()).toContain("loop");
  });

  it("explains SyntaxError missing quote clearly", () => {
    const res = translatePythonError(
      "SyntaxError",
      "unterminated string literal (detected at line 1)",
      1
    );
    expect(res.title).toBe("Missing closing quote");
    expect(res.lineNumber).toBe(1);
    expect(res.explanation).toContain("On line 1:");
  });

  it("explains NameError with the unknown identifier name", () => {
    const res = translatePythonError("NameError", "name 'scroe' is not defined", 2);
    expect(res.title).toContain("scroe");
    expect(res.suggestion).toContain("scroe");
  });

  it("explains IndentationError, IndexError, TypeError, and ZeroDivisionError", () => {
    expect(translatePythonError("IndentationError", "expected an indented block", 3).title).toContain(
      "Indentation"
    );
    expect(translatePythonError("IndexError", "list index out of range", 2).explanation).toContain(
      "position"
    );
    expect(translatePythonError("TypeError", "can only concatenate str", 1).title).toContain(
      "Incompatible"
    );
    expect(translatePythonError("ZeroDivisionError", "division by zero", 1).title).toContain(
      "zero"
    );
  });
});
