// JavaBrew Java runner — a tiny dependency-free HTTP service.
// It accepts source files, compiles & runs them inside an ephemeral, hardened
// Docker container (javabrew-runner:21) and returns compile/test/stdout results.
//
//   build the sandbox image:  pnpm runner:build
//   start this service:       pnpm runner:start   (needs the docker CLI)
import http from "node:http";
import { spawn } from "node:child_process";
import {
  mkdtemp,
  writeFile,
  rm,
  readFile,
  readdir,
  chmod,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const PORT = Number(process.env.PORT ?? 8080);
const IMAGE = process.env.RUNNER_IMAGE ?? "javabrew-runner:21";
const RUN_TIMEOUT_S = 12; // inner (per-program) timeout
const HARD_TIMEOUT_MS = 25_000; // outer kill switch
const NAME_RE = /^[A-Za-z0-9_]+\.java$/;

function send(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > 512 * 1024) {
        reject(new Error("payload-too-large"));
        req.destroy();
        return;
      }
      data += c;
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const sanitizeClass = (s) =>
  typeof s === "string" && /^[A-Za-z0-9_.$]+$/.test(s) ? s : "Main";

function dockerRun(tmp, script) {
  return new Promise((resolve) => {
    const args = [
      "run",
      "--rm",
      "--network=none",
      "--memory=320m",
      "--memory-swap=320m",
      "--cpus=1",
      "--pids-limit=128",
      "--read-only",
      "--tmpfs",
      "/tmp:rw,exec,size=64m",
      "-u",
      "1000:1000",
      "-v",
      `${tmp}:/work:rw`,
      "-w",
      "/work",
      IMAGE,
      "/bin/sh",
      "-c",
      script,
    ];
    const proc = spawn("docker", args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    let killed = false;
    const timer = setTimeout(() => {
      killed = true;
      proc.kill("SIGKILL");
    }, HARD_TIMEOUT_MS);
    proc.stdout.on("data", (d) => (out += d));
    proc.stderr.on("data", (d) => (err += d));
    proc.on("error", (e) => {
      clearTimeout(timer);
      resolve({ spawnError: e.message });
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, out, err, killed });
    });
  });
}

const decodeXml = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

function parseJUnitXml(xml) {
  const tests = [];
  const caseRe =
    /<testcase\b[^>]*\bname="([^"]*)"[^>]*?(\/>|>([\s\S]*?)<\/testcase>)/g;
  let m;
  while ((m = caseRe.exec(xml))) {
    const name = decodeXml(m[1]);
    const inner = m[3] || "";
    const failed = /<(failure|error)\b/.test(inner);
    let message;
    const fm = inner.match(/<(?:failure|error)\b[^>]*\bmessage="([^"]*)"/);
    if (fm) message = decodeXml(fm[1]);
    tests.push({ name, passed: !failed, message });
  }
  return tests;
}

async function handleRun(body) {
  let req;
  try {
    req = JSON.parse(body);
  } catch {
    return { ok: false, error: "bad-json" };
  }

  const files = Array.isArray(req.files) ? req.files : [];
  if (files.length === 0) return { ok: false, error: "no-files" };
  if (files.length > 6) return { ok: false, error: "too-many-files" };
  for (const f of files) {
    if (typeof f?.name !== "string" || !NAME_RE.test(f.name))
      return { ok: false, error: "bad-filename" };
    if (typeof f?.content !== "string" || f.content.length > 80_000)
      return { ok: false, error: "bad-content" };
  }

  const mode = req.mode === "run" ? "run" : "junit";
  const tmp = await mkdtemp(path.join(os.tmpdir(), "jb-run-"));
  try {
    await chmod(tmp, 0o777);
    for (const f of files)
      await writeFile(path.join(tmp, f.name), f.content, "utf8");
    if (mode === "run" && typeof req.stdin === "string")
      await writeFile(path.join(tmp, "__stdin.txt"), req.stdin, "utf8");

    let script;
    if (mode === "junit") {
      const test = sanitizeClass(req.testClass ?? "SolutionTest");
      script = [
        "cd /work",
        'javac -cp "/opt/junit/junit.jar:." -d . *.java 2>compile.err; echo $? >compile.code',
        'if [ "$(cat compile.code)" = "0" ]; then',
        `  timeout ${RUN_TIMEOUT_S} java -jar /opt/junit/junit.jar execute -cp . --select-class ${test} --reports-dir reports --disable-banner --disable-ansi-colors >run.out 2>run.err; echo $? >run.code`,
        "fi",
      ].join("\n");
    } else {
      const main = sanitizeClass(req.mainClass ?? "Main");
      const stdinRedir = typeof req.stdin === "string" ? " < __stdin.txt" : "";
      script = [
        "cd /work",
        "javac -d . *.java 2>compile.err; echo $? >compile.code",
        'if [ "$(cat compile.code)" = "0" ]; then',
        `  timeout ${RUN_TIMEOUT_S} java ${main}${stdinRedir} >run.out 2>run.err; echo $? >run.code`,
        "fi",
      ].join("\n");
    }

    const r = await dockerRun(tmp, script);
    if (r.spawnError) return { ok: false, error: "runner-no-docker" };

    const read = async (n) => {
      try {
        return await readFile(path.join(tmp, n), "utf8");
      } catch {
        return "";
      }
    };

    if (r.killed) {
      return {
        ok: true,
        timedOut: true,
        stdout: await read("run.out"),
        stderr: "Execution killed (hard timeout).",
      };
    }

    const compileCode = (await read("compile.code")).trim();
    if (compileCode !== "0") {
      return {
        ok: true,
        compileError: (await read("compile.err")).trim() || "Compilation failed.",
      };
    }

    const runOut = await read("run.out");
    const runErr = await read("run.err");
    const runCode = (await read("run.code")).trim();
    const timedOut = runCode === "124";

    if (mode === "junit") {
      const tests = [];
      try {
        const dir = path.join(tmp, "reports");
        for (const n of await readdir(dir)) {
          if (n.endsWith(".xml"))
            tests.push(...parseJUnitXml(await readFile(path.join(dir, n), "utf8")));
        }
      } catch {
        /* no reports */
      }
      return { ok: true, stdout: runOut, stderr: runErr, timedOut, tests };
    }

    return { ok: true, stdout: runOut, stderr: runErr, timedOut };
  } finally {
    rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
}

http
  .createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health")
      return send(res, 200, { ok: true, image: IMAGE });
    if (req.method === "POST" && req.url === "/run") {
      try {
        const body = await readBody(req);
        return send(res, 200, await handleRun(body));
      } catch (e) {
        return send(res, 200, { ok: false, error: String(e?.message ?? e) });
      }
    }
    send(res, 404, { ok: false, error: "not-found" });
  })
  .listen(PORT, () =>
    console.log(`☕ JavaBrew runner listening on :${PORT} (image ${IMAGE})`),
  );
