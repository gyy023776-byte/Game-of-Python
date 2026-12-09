export interface FriendlyPythonError {
  title: string;
  explanation: string;
  suggestion: string;
  lineNumber: number | null;
  rawError: string;
}

export function translatePythonError(
  errorType: string | null | undefined,
  errorMessage: string | null | undefined,
  lineNumber: number | null | undefined = null
): FriendlyPythonError {
  const type = (errorType ?? "Error").trim();
  const msg = (errorMessage ?? "Something went wrong").trim();
  const line = typeof lineNumber === "number" ? lineNumber : null;
  const linePrefix = line ? `On line ${line}: ` : "";
  const rawError = `${type}: ${msg}`;

  if (type === "TimeoutError") {
    return {
      title: "Took too long to finish",
      explanation:
        "Your code ran for more than 3 seconds, which usually means a loop kept repeating without stopping.",
      suggestion:
        "Check your while loop condition and make sure the counter changes on every pass so the loop can end.",
      lineNumber: line,
      rawError,
    };
  }

  if (type === "SyntaxError") {
    const lower = msg.toLowerCase();
    if (lower.includes("unterminated string") || lower.includes("eol while scanning")) {
      return {
        title: "Missing closing quote",
        explanation: `${linePrefix}You opened quotes (" or ') for text, but forgot to close them at the end.`,
        suggestion: 'Add the matching quote at the end of your text, like print("Ready!").',
        lineNumber: line,
        rawError,
      };
    }
    if (lower.includes("was never closed") || lower.includes("unexpected eof")) {
      return {
        title: "Unclosed bracket or parenthesis",
        explanation: `${linePrefix}An opening (, [, or { doesn't have its matching closing symbol.`,
        suggestion: "Count your opening and closing parentheses to make sure they pair up.",
        lineNumber: line,
        rawError,
      };
    }
    if (lower.includes("expected ':'")) {
      return {
        title: "Missing colon (:)",
        explanation: `${linePrefix}Python needs a colon : at the end of if, elif, else, for, while, and def lines.`,
        suggestion: "Add a : at the very end of that header line.",
        lineNumber: line,
        rawError,
      };
    }
    if (lower.includes("cannot assign") || lower.includes("invalid syntax")) {
      return {
        title: "Small typo in Python grammar",
        explanation: `${linePrefix}Python got confused by how this line is written. Common causes: using = instead of == inside an if check, or a missing colon :.`,
        suggestion:
          "Double-check quotes, colons (:), parentheses (), and use == when comparing two values.",
        lineNumber: line,
        rawError,
      };
    }
    return {
      title: "Syntax check needed",
      explanation: `${linePrefix}Python couldn't read this line because of a formatting or punctuation typo.`,
      suggestion: "Look closely for missing quotes, colons (:), or parentheses ().",
      lineNumber: line,
      rawError,
    };
  }

  if (type === "IndentationError" || type === "TabError") {
    return {
      title: "Spacing / Indentation issue",
      explanation: `${linePrefix}Python uses spaces at the start of a line to know which code belongs inside an if, loop, or function.`,
      suggestion:
        "Make sure lines inside an if or loop are indented by 4 spaces, and top-level lines start at the left edge.",
      lineNumber: line,
      rawError,
    };
  }

  if (type === "NameError") {
    const match = msg.match(/name '([^']+)' is not defined/);
    const missingName = match?.[1];
    return {
      title: missingName ? `Unknown name "${missingName}"` : "Unknown variable or word",
      explanation: `${linePrefix}Python doesn't recognize ${missingName ? `"${missingName}"` : "that name"} yet.`,
      suggestion: missingName
        ? `Check for typos in "${missingName}", make sure you defined it before using it, or wrap it in quotes "${missingName}" if you meant plain text.`
        : "Check spelling or wrap plain text in quotes.",
      lineNumber: line,
      rawError,
    };
  }

  if (type === "TypeError") {
    return {
      title: "Incompatible value types",
      explanation: `${linePrefix}You tried to mix two different types that don't combine directly (for example, adding text + a number with +).`,
      suggestion:
        "Wrap numbers with str(number) when joining text, or pass multiple items to print(a, b) separated by a comma.",
      lineNumber: line,
      rawError,
    };
  }

  if (type === "IndexError") {
    return {
      title: "List position out of range",
      explanation: `${linePrefix}You asked for an item position that doesn't exist in the list.`,
      suggestion:
        "Remember Python list indexes start at 0! A 3-item list has indexes 0, 1, and 2.",
      lineNumber: line,
      rawError,
    };
  }

  if (type === "ZeroDivisionError") {
    return {
      title: "Cannot divide by zero",
      explanation: `${linePrefix}Math doesn't allow dividing a number by 0.`,
      suggestion: "Make sure the number on the right side of / is not 0.",
      lineNumber: line,
      rawError,
    };
  }

  if (type === "ValueError") {
    return {
      title: "Unexpected value",
      explanation: `${linePrefix}The value has the right type, but its contents couldn't be used (like converting "hello" into int()).`,
      suggestion: "Check that any text you convert to a number only contains digits.",
      lineNumber: line,
      rawError,
    };
  }

  return {
    title: `${type} occurred`,
    explanation: `${linePrefix}${msg}`,
    suggestion: "Read the line carefully and try adjusting it step by step, or reveal a hint.",
    lineNumber: line,
    rawError,
  };
}
