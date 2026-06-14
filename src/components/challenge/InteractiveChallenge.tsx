"use client";

import { useState, useTransition, Fragment } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { ui } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { ChallengeMeta, HintBox, Feedback } from "@/components/challenge/parts";
import { gradeInteractiveAction } from "@/lib/actions/challenge-actions";
import type { PublicChallenge } from "@/lib/public-challenge";
import type { InteractiveAnswer } from "@/lib/grading";
import type { SuccessSummary } from "@/lib/progress";
import type { Bilingual } from "@/lib/schemas";
import { cn } from "@/lib/utils";

function CodeView({ code }: { code: string }) {
  return (
    <pre className="mt-2 overflow-x-auto rounded-xl border border-border bg-[#1b1310] p-3 font-mono text-[13px] leading-relaxed text-foreground/90">
      <code>{code}</code>
    </pre>
  );
}

type NonCode = Exclude<PublicChallenge, { type: "code" }>;

export function InteractiveChallenge({
  challenge,
  levelId,
  index,
  total,
  initiallySolved,
  onSolved,
}: {
  challenge: NonCode;
  levelId: number;
  index: number;
  total: number;
  initiallySolved: boolean;
  onSolved: (id: string, summary: SuccessSummary | null) => void;
}) {
  const { t } = useLocale();
  const [pending, start] = useTransition();
  const [solved, setSolved] = useState(initiallySolved);
  const [result, setResult] = useState<{
    state: "correct" | "incorrect" | "error";
    explanation?: Bilingual | null;
    beans?: number;
  } | null>(null);

  const [optionId, setOptionId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [blanks, setBlanks] = useState<string[]>(
    challenge.type === "fillBlank"
      ? Array(challenge.blanks.length).fill("")
      : [],
  );
  const [order, setOrder] = useState<string[]>(
    challenge.type === "orderLines" ? challenge.lines.map((l) => l.id) : [],
  );

  function buildAnswer(): InteractiveAnswer | null {
    switch (challenge.type) {
      case "mcq":
      case "fixBug":
        return optionId ? { kind: "option", optionId } : null;
      case "predictOutput":
        return { kind: "text", text };
      case "fillBlank":
        return { kind: "blanks", values: blanks };
      case "orderLines":
        return { kind: "order", order };
    }
  }

  function check() {
    const answer = buildAnswer();
    if (!answer) return;
    start(async () => {
      const res = await gradeInteractiveAction(levelId, challenge.id, answer);
      if (!res.ok) {
        setResult({ state: "error" });
        return;
      }
      if (res.correct) {
        setSolved(true);
        setResult({
          state: "correct",
          explanation: res.explanation,
          beans: res.summary?.beansAwarded,
        });
        onSolved(challenge.id, res.summary);
      } else {
        setResult({ state: "incorrect", explanation: res.explanation });
      }
    });
  }

  function move(i: number, dir: -1 | 1) {
    setOrder((o) => {
      const a = [...o];
      const j = i + dir;
      if (j < 0 || j >= a.length) return a;
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });
  }

  const canCheck = (() => {
    switch (challenge.type) {
      case "mcq":
      case "fixBug":
        return !!optionId;
      case "predictOutput":
        return text.length > 0;
      case "fillBlank":
        return blanks.every((b) => b.trim().length > 0);
      case "orderLines":
        return true;
    }
  })();

  const lineText = (id: string) =>
    challenge.type === "orderLines"
      ? (challenge.lines.find((l) => l.id === id)?.text ?? "")
      : "";

  return (
    <div className="card-coffee p-5">
      <ChallengeMeta
        type={challenge.type}
        xp={challenge.xp}
        index={index}
        total={total}
        solved={solved}
      />
      <p className="font-medium text-foreground">{t(challenge.prompt)}</p>

      {/* code context */}
      {(challenge.type === "mcq" || challenge.type === "fixBug") &&
        challenge.code && <CodeView code={challenge.code} />}
      {challenge.type === "predictOutput" && <CodeView code={challenge.code} />}

      {/* input */}
      <div className="mt-3">
        {(challenge.type === "mcq" || challenge.type === "fixBug") && (
          <div className="grid gap-2">
            {challenge.options.map((o) => {
              const active = optionId === o.id;
              const mono =
                challenge.type === "fixBug" ||
                (challenge.type === "mcq" && challenge.optionsMono);
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={solved}
                  onClick={() => setOptionId(o.id)}
                  className={cn(
                    "rounded-xl border px-4 py-2.5 text-left text-sm transition-colors",
                    mono && "font-mono whitespace-pre-wrap",
                    active
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-surface-2 text-muted hover:border-border-strong hover:text-foreground",
                  )}
                >
                  {t(o.text)}
                </button>
              );
            })}
          </div>
        )}

        {challenge.type === "predictOutput" && (
          <textarea
            value={text}
            disabled={solved}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            spellCheck={false}
            placeholder={t(ui.output)}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-sm text-foreground ring-focus focus:border-primary"
          />
        )}

        {challenge.type === "fillBlank" && (
          <pre className="overflow-x-auto rounded-xl border border-border bg-[#1b1310] p-3 font-mono text-[13px] leading-7 text-foreground/90">
            <code>
              {challenge.code
                .split(/\{\{(\d+)\}\}/)
                .map((part, i) => {
                  if (i % 2 === 1) {
                    const idx = Number(part);
                    return (
                      <input
                        key={i}
                        value={blanks[idx] ?? ""}
                        disabled={solved}
                        onChange={(e) =>
                          setBlanks((b) => {
                            const a = [...b];
                            a[idx] = e.target.value;
                            return a;
                          })
                        }
                        style={{
                          width: `${challenge.blanks[idx]?.width ?? 8}ch`,
                        }}
                        className="mx-0.5 inline-block rounded border border-primary/50 bg-surface px-1 py-0.5 font-mono text-accent ring-focus focus:border-primary"
                      />
                    );
                  }
                  return <Fragment key={i}>{part}</Fragment>;
                })}
            </code>
          </pre>
        )}

        {challenge.type === "orderLines" && (
          <ol className="space-y-1.5">
            {order.map((id, i) => (
              <li
                key={id}
                className="flex items-center gap-2 rounded-xl border border-border bg-[#1b1310] py-1.5 pl-3 pr-1.5"
              >
                <code className="flex-1 overflow-x-auto whitespace-pre font-mono text-[13px] text-foreground/90">
                  {lineText(id)}
                </code>
                <div className="flex flex-col">
                  <button
                    type="button"
                    disabled={solved || i === 0}
                    onClick={() => move(i, -1)}
                    className="rounded p-0.5 text-subtle hover:text-foreground disabled:opacity-30"
                    aria-label="up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={solved || i === order.length - 1}
                    onClick={() => move(i, 1)}
                    className="rounded p-0.5 text-subtle hover:text-foreground disabled:opacity-30"
                    aria-label="down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <HintBox hint={challenge.hint} />

      {result && (
        <Feedback
          state={result.state}
          explanation={result.explanation}
          beans={result.beans}
        />
      )}

      {!solved && (
        <div className="mt-4">
          <Button onClick={check} disabled={!canCheck || pending}>
            {pending ? "…" : t(ui.checkAnswer)}
          </Button>
        </div>
      )}
    </div>
  );
}
