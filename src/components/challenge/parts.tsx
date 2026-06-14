"use client";

import { useState } from "react";
import { Lightbulb, CheckCircle2, XCircle } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { ui, type Bilingual, type Locale } from "@/lib/i18n";
import { Badge } from "@/components/ui/Badge";
import type { ChallengeType } from "@/lib/schemas";

export const typeLabel: Record<ChallengeType, Bilingual> = {
  mcq: { tr: "Çoktan Seçmeli", en: "Multiple Choice" },
  predictOutput: { tr: "Çıktıyı Tahmin Et", en: "Predict the Output" },
  fixBug: { tr: "Hatayı Bul", en: "Fix the Bug" },
  fillBlank: { tr: "Boşlukları Doldur", en: "Fill the Blanks" },
  orderLines: { tr: "Satırları Sırala", en: "Order the Lines" },
  code: { tr: "Kod Yaz & Çalıştır", en: "Write & Run Code" },
};

export function ChallengeMeta({
  type,
  xp,
  index,
  total,
  solved,
}: {
  type: ChallengeType;
  xp: number;
  index: number;
  total: number;
  solved: boolean;
}) {
  const { t } = useLocale();
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <Badge tone="muted">
        {index + 1}/{total}
      </Badge>
      <Badge tone={type === "code" ? "info" : "primary"}>{t(typeLabel[type])}</Badge>
      <Badge tone="bean">+{xp} {t(ui.beans)}</Badge>
      {solved && (
        <Badge tone="bean">
          <CheckCircle2 className="h-3.5 w-3.5" /> {t(ui.completed)}
        </Badge>
      )}
    </div>
  );
}

export function HintBox({ hint }: { hint?: Bilingual }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  if (!hint) return null;
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
      >
        <Lightbulb className="h-4 w-4" /> {t(ui.showHint)}
      </button>
      {open && (
        <p className="mt-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-muted">
          {t(hint)}
        </p>
      )}
    </div>
  );
}

export function Feedback({
  state,
  explanation,
  beans,
}: {
  state: "correct" | "incorrect" | "error";
  explanation?: Bilingual | null;
  beans?: number;
}) {
  const { t, locale } = useLocale();
  if (state === "correct") {
    return (
      <div className="mt-4 rounded-xl border border-bean/30 bg-bean/10 p-3">
        <p className="flex items-center gap-2 font-bold text-bean">
          <CheckCircle2 className="h-5 w-5" /> {t(ui.correct)}
          {beans ? (
            <span className="text-sm font-semibold">
              {" "}
              +{beans} {t(ui.beans)} 🫘
            </span>
          ) : null}
        </p>
        {explanation && (
          <p className="mt-2 text-sm text-foreground/90">
            {explanation[locale as Locale]}
          </p>
        )}
      </div>
    );
  }
  if (state === "error") {
    return (
      <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
        {locale === "tr"
          ? "Bir şeyler ters gitti. Tekrar dene."
          : "Something went wrong. Try again."}
      </div>
    );
  }
  return (
    <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 p-3">
      <p className="flex items-center gap-2 font-bold text-danger">
        <XCircle className="h-5 w-5" /> {t(ui.incorrect)}
      </p>
    </div>
  );
}
