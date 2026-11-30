"use client";

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

export interface RunResult {
  error: string | null;
  tests: TestResult[];
  stdout: string;
}

type Status = "loading-runtime" | "loading-packages" | "running";

let worker: Worker | null = null;
let seq = 0;

function getWorker(): Worker {
  worker ??= new Worker(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/pyodide-worker.js`);
  return worker;
}

function kill() {
  worker?.terminate();
  worker = null;
}

function call(
  msg: { type: "load" | "run"; code?: string; tests?: string; packages?: string[] },
  timeoutMs: number,
  onStatus?: (s: Status) => void,
): Promise<RunResult | null> {
  const id = ++seq;
  const w = getWorker();
  return new Promise((resolve, reject) => {
    // The timer starts after packages are loaded, so downloads don't count against the run time.
    let timer: ReturnType<typeof setTimeout> | null = null;
    const startTimer = (ms: number) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        cleanup();
        kill();
        reject(new Error(`הקוד רץ יותר מ-${Math.round(ms / 1000)} שניות ונעצר. אולי יש לולאה אינסופית?`));
      }, ms);
    };
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (d.id !== id) return;
      if (d.type === "status") {
        onStatus?.("loading-packages");
        startTimer(180_000);
        return;
      }
      cleanup();
      if (d.type === "ready") resolve(null);
      else if (d.type === "result") resolve(d.result as RunResult);
      else reject(new Error(d.error || "שגיאה בהרצת Python"));
    };
    const onError = (e: ErrorEvent) => {
      cleanup();
      kill();
      reject(new Error(`לא הצלחנו לטעון את סביבת Python (Pyodide): ${e.message || "בדקו חיבור לאינטרנט"}`));
    };
    function cleanup() {
      if (timer) clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
    }
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    // First call downloads the runtime (~10MB), so allow it plenty of time.
    startTimer(timeoutMs);
    w.postMessage({ id, ...msg });
  });
}

let runtimeLoaded = false;

export async function runPython(code: string, tests: string | undefined, packages: string[] = [], onStatus?: (s: Status) => void): Promise<RunResult> {
  if (!runtimeLoaded) {
    onStatus?.("loading-runtime");
    await call({ type: "load", packages }, 180_000, onStatus);
    runtimeLoaded = true;
  }
  onStatus?.("running");
  try {
    return (await call({ type: "run", code, tests, packages }, 20_000, onStatus)) as RunResult;
  } catch (e) {
    if (!worker) runtimeLoaded = false; // the worker was killed; reload next time
    throw e;
  }
}

export function formatTestReport(r: RunResult): string {
  const lines: string[] = [];
  if (r.error) lines.push(`Runtime error:\n${r.error}`);
  for (const t of r.tests) lines.push(`${t.passed ? "PASS" : "FAIL"} ${t.name}${t.message ? `: ${t.message}` : ""}`);
  if (r.stdout.trim()) lines.push(`stdout:\n${r.stdout.slice(-3000)}`);
  return lines.join("\n");
}
