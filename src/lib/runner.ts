// Client for the sandboxed Java runner microservice (see /runner).

export type RunFile = { name: string; content: string };

export type RunRequest = {
  mode: "run" | "junit";
  files: RunFile[];
  mainClass?: string; // mode "run"
  testClass?: string; // mode "junit"
  stdin?: string;
};

export type TestResult = {
  name: string;
  passed: boolean;
  message?: string;
};

export type RunResponse = {
  ok: boolean;
  compileError?: string;
  stdout?: string;
  stderr?: string;
  timedOut?: boolean;
  durationMs?: number;
  tests?: TestResult[];
  error?: string; // transport / infrastructure error
};

const RUNNER_URL = process.env.JAVA_RUNNER_URL ?? "http://localhost:8080";

export async function runJava(req: RunRequest): Promise<RunResponse> {
  try {
    const res = await fetch(`${RUNNER_URL}/run`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(req),
      signal: AbortSignal.timeout(25_000),
      cache: "no-store",
    });
    if (!res.ok) return { ok: false, error: `runner-http-${res.status}` };
    return (await res.json()) as RunResponse;
  } catch {
    return { ok: false, error: "runner-unavailable" };
  }
}
