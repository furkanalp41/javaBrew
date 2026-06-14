"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, XCircle, RotateCcw, Play, Terminal } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { ui } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { ChallengeMeta, HintBox } from "@/components/challenge/parts";
import { runCodeAction } from "@/lib/actions/challenge-actions";
import type { PublicChallenge } from "@/lib/public-challenge";
import type { RunResponse } from "@/lib/runner";
import type { SuccessSummary } from "@/lib/progress";
import type { Bilingual, Locale } from "@/lib/i18n";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center rounded-xl border border-border bg-[#1b1310] text-sm text-subtle">
        ☕ …
      </div>
    ),
  },
);

type CodeCh = Extract<PublicChallenge, { type: "code" }>;

export function CodeChallenge({
  challenge,
  levelId,
  index,
  total,
  initiallySolved,
  onSolved,
}: {
  challenge: CodeCh;
  levelId: number;
  index: number;
  total: number;
  initiallySolved: boolean;
  onSolved: (id: string, summary: SuccessSummary | null) => void;
}) {
  const { t, locale } = useLocale();
  const [code, setCode] = useState(challenge.starter);
  const [pending, start] = useTransition();
  const [solved, setSolved] = useState(initiallySolved);
  const [run, setRun] = useState<RunResponse | null>(null);
  const [passed, setPassed] = useState(false);
  const [explanation, setExplanation] = useState<Bilingual | null>(null);
  const [transport, setTransport] = useState<string | null>(null);

  function execute() {
    setTransport(null);
    start(async () => {
      const res = await runCodeAction(levelId, challenge.id, code);
      if (!res.ok) {
        setTransport(res.reason);
        return;
      }
      setRun(res.run);
      setPassed(res.passed);
      setExplanation(res.explanation);
      if (res.passed) {
        setSolved(true);
        onSolved(challenge.id, res.summary);
      }
    });
  }

  return (
    <div className="card-coffee p-5">
      <ChallengeMeta
        type="code"
        xp={challenge.xp}
        index={index}
        total={total}
        solved={solved}
      />
      <p className="mb-3 font-medium text-foreground">{t(challenge.prompt)}</p>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="flex items-center justify-between border-b border-border bg-surface-2 px-3 py-1.5">
          <span className="font-mono text-xs text-subtle">
            {challenge.entryClass}.java
          </span>
          <button
            type="button"
            onClick={() => setCode(challenge.starter)}
            className="inline-flex items-center gap-1 text-xs text-subtle hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" /> {t(ui.reset)}
          </button>
        </div>
        <MonacoEditor
          height="320px"
          defaultLanguage="java"
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: 13,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            tabSize: 4,
            automaticLayout: true,
            padding: { top: 10 },
          }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button onClick={execute} disabled={pending} variant="bean">
          <Play className="h-4 w-4" />
          {pending ? t(ui.running) : t(ui.runCode)}
        </Button>
        {solved && (
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-bean">
            <CheckCircle2 className="h-4 w-4" /> {t(ui.completed)}
          </span>
        )}
      </div>

      <HintBox hint={challenge.hint} />

      {/* transport / runner unavailable */}
      {transport && (
        <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {transport === "auth"
            ? t(ui.loginToTrack)
            : locale === "tr"
              ? "Java çalıştırıcı şu an erişilemiyor. (docker compose up java-runner)"
              : "The Java runner is unavailable right now. (docker compose up java-runner)"}
        </div>
      )}

      {/* results */}
      {run && (
        <div className="mt-4 space-y-3">
          {run.compileError ? (
            <ResultBlock title={locale === "tr" ? "Derleme Hatası" : "Compile Error"} tone="error">
              {run.compileError}
            </ResultBlock>
          ) : (
            <>
              {run.tests && run.tests.length > 0 && (
                <div className="rounded-xl border border-border bg-surface-2 p-3">
                  <p className="mb-2 text-sm font-semibold text-muted">
                    {t(ui.tests)}
                  </p>
                  <ul className="space-y-1">
                    {run.tests.map((tr, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 font-mono text-[13px]"
                      >
                        {tr.passed ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bean" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                        )}
                        <span
                          className={tr.passed ? "text-foreground/90" : "text-danger"}
                        >
                          {tr.name}
                          {tr.message ? ` — ${tr.message}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {run.stdout && run.stdout.trim() && (
                <ResultBlock
                  title={
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="h-4 w-4" /> {t(ui.output)}
                    </span>
                  }
                  tone="plain"
                >
                  {run.stdout}
                </ResultBlock>
              )}
              {run.stderr && run.stderr.trim() && (
                <ResultBlock title="stderr" tone="error">
                  {run.stderr}
                </ResultBlock>
              )}
            </>
          )}

          {passed && (
            <div className="rounded-xl border border-bean/30 bg-bean/10 p-3">
              <p className="font-bold text-bean">✅ {t(ui.correct)}</p>
              {explanation && (
                <p className="mt-1 text-sm text-foreground/90">
                  {explanation[locale as Locale]}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResultBlock({
  title,
  tone,
  children,
}: {
  title: React.ReactNode;
  tone: "error" | "plain";
  children: React.ReactNode;
}) {
  return (
    <div
      className={
        tone === "error"
          ? "rounded-xl border border-danger/30 bg-danger/10 p-3"
          : "rounded-xl border border-border bg-[#1b1310] p-3"
      }
    >
      <p
        className={
          tone === "error"
            ? "mb-1 text-sm font-semibold text-danger"
            : "mb-1 text-sm font-semibold text-muted"
        }
      >
        {title}
      </p>
      <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[13px] text-foreground/90">
        {children}
      </pre>
    </div>
  );
}
