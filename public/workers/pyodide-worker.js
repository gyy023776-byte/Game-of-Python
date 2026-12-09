/* eslint-disable no-undef */
const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/";

let pyodideInstance = null;
let initPromise = null;

async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (!initPromise) {
    initPromise = (async () => {
      importScripts(`${PYODIDE_INDEX_URL}pyodide.js`);
      pyodideInstance = await loadPyodide({
        indexURL: PYODIDE_INDEX_URL,
      });
      return pyodideInstance;
    })();
  }
  return initPromise;
}

self.onmessage = async (event) => {
  const { id, type, code, stdin } = event.data || {};

  if (type === "init") {
    try {
      await ensurePyodide();
      self.postMessage({ id, type: "ready", ok: true });
    } catch (err) {
      self.postMessage({
        id,
        type: "ready",
        ok: false,
        errorMessage: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  if (type === "run") {
    try {
      const pyodide = await ensurePyodide();
      const stdinLines = typeof stdin === "string" && stdin.length > 0 ? stdin.split("\n") : [];

      pyodide.globals.set("__gop_user_code__", code || "");
      pyodide.globals.set("__gop_stdin_lines__", pyodide.toPy(stdinLines));

      const runnerScript = `
import sys, io, traceback, builtins

__gop_stdout__ = io.StringIO()
__gop_stderr__ = io.StringIO()
__gop_orig_stdout__ = sys.stdout
__gop_orig_stderr__ = sys.stderr
__gop_orig_input__ = builtins.input
__gop_stdin_iter__ = iter(__gop_stdin_lines__)

def __gop_fake_input__(prompt=""):
    if prompt:
        __gop_stdout__.write(str(prompt))
    try:
        return next(__gop_stdin_iter__)
    except StopIteration:
        return ""

sys.stdout = __gop_stdout__
sys.stderr = __gop_stderr__
builtins.input = __gop_fake_input__

__gop_ok__ = True
__gop_err_type__ = None
__gop_err_msg__ = None
__gop_err_line__ = None

try:
    __gop_compiled__ = compile(__gop_user_code__, "<playground.py>", "exec")
    __gop_ns__ = {"__name__": "__main__"}
    exec(__gop_compiled__, __gop_ns__)
except Exception as exc:
    __gop_ok__ = False
    __gop_err_type__ = type(exc).__name__
    __gop_err_msg__ = str(exc)
    if hasattr(exc, "lineno") and exc.lineno is not None:
        __gop_err_line__ = int(exc.lineno)
    else:
        tb = traceback.extract_tb(exc.__traceback__)
        for frame in reversed(tb):
            if frame.filename == "<playground.py>":
                __gop_err_line__ = int(frame.lineno)
                break
finally:
    sys.stdout = __gop_orig_stdout__
    sys.stderr = __gop_orig_stderr__
    builtins.input = __gop_orig_input__

{
    "ok": __gop_ok__,
    "stdout": __gop_stdout__.getvalue(),
    "stderr": __gop_stderr__.getvalue(),
    "errorType": __gop_err_type__,
    "errorMessage": __gop_err_msg__,
    "lineNumber": __gop_err_line__,
}
`;

      const pyResult = await pyodide.runPythonAsync(runnerScript);
      const jsResult = pyResult.toJs({ dict_converter: Object.fromEntries });
      pyResult.destroy();

      self.postMessage({
        id,
        type: "result",
        ...jsResult,
      });
    } catch (err) {
      self.postMessage({
        id,
        type: "result",
        ok: false,
        stdout: "",
        stderr: "",
        errorType: "RuntimeError",
        errorMessage: err instanceof Error ? err.message : String(err),
        lineNumber: null,
      });
    }
  }
};
