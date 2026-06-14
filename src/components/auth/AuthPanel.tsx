"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { ui } from "@/lib/i18n";

export function AuthPanel({ mode }: { mode: "login" | "register" }) {
  const { t } = useLocale();
  return (
    <div className="w-full">
      <h1 className="text-2xl font-extrabold tracking-tight">
        {mode === "register" ? t(ui.registerTitle) : t(ui.loginTitle)}
      </h1>
      <p className="mb-6 mt-1 text-sm text-muted">
        {mode === "register" ? t(ui.registerSubtitle) : t(ui.loginSubtitle)}
      </p>
      <AuthForm mode={mode} />
    </div>
  );
}
