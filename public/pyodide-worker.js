/* Runs learner Python code in the browser with Pyodide, isolated in a Web Worker
   so an infinite loop can be stopped by terminating the worker. */
/* global importScripts, loadPyodide */
const PYODIDE_VERSION = "0.29.5";
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodideReady = null;
const loadedPackages = new Set();

function getPyodide() {
  if (!pyodideReady) {
    importScripts(INDEX_URL + "pyodide.js");
    pyodideReady = loadPyodide({ indexURL: INDEX_URL });
  }
  return pyodideReady;
}

const HARNESS = `
import sys, io, traceback, json
_buf = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout = sys.stderr = _buf
_result = {"error": None, "tests": []}
_ns = {"__name__": "__main__"}
try:
    exec(compile(USER_CODE, "solution.py", "exec"), _ns)
except BaseException:
    _result["error"] = traceback.format_exc(limit=-4)
if _result["error"] is None and TEST_CODE:
    try:
        exec(compile(TEST_CODE, "tests.py", "exec"), _ns)
        for _name in [k for k in list(_ns) if k.startswith("test_") and callable(_ns[k])]:
            try:
                _ns[_name]()
                _result["tests"].append({"name": _name, "passed": True, "message": ""})
            except AssertionError as _e:
                _result["tests"].append({"name": _name, "passed": False, "message": str(_e) or "assert נכשל"})
            except BaseException as _e:
                _result["tests"].append({"name": _name, "passed": False, "message": f"{type(_e).__name__}: {_e}"})
    except BaseException:
        _result["error"] = "שגיאה בטעינת הבדיקות:\\n" + traceback.format_exc(limit=-2)
sys.stdout, sys.stderr = _old_out, _old_err
_result["stdout"] = _buf.getvalue()[-20000:]
json.dumps(_result)
`;

self.onmessage = async (event) => {
  const { id, type, code, tests, packages } = event.data;
  try {
    const py = await getPyodide();
    const missing = (packages || []).filter((p) => !loadedPackages.has(p));
    if (missing.length) {
      self.postMessage({ id, type: "status", status: "loading-packages", packages: missing });
      await py.loadPackage(missing);
      missing.forEach((p) => loadedPackages.add(p));
    }
    if (type === "load") {
      self.postMessage({ id, type: "ready" });
      return;
    }
    py.globals.set("USER_CODE", code || "");
    py.globals.set("TEST_CODE", tests || "");
    const json = await py.runPythonAsync(HARNESS);
    self.postMessage({ id, type: "result", result: JSON.parse(json) });
  } catch (err) {
    self.postMessage({ id, type: "fatal", error: String((err && err.message) || err) });
  }
};
