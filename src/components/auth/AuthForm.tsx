"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  registerAction,
  loginAction,
  type AuthState,
} from "@/lib/actions/auth-actions";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { ui, type Bilingual } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";

const errorMessages: Record<string, Bilingual> = {
  invalid: {
    tr: "Lütfen tüm alanları doğru doldur (parola en az 6 karakter).",
    en: "Please fill every field correctly (password min 6 chars).",
  },
  exists: {
    tr: "Bu e-posta zaten kayıtlı. Giriş yapmayı dene.",
    en: "That email is already registered. Try logging in.",
  },
  credentials: {
    tr: "E-posta veya parola hatalı.",
    en: "Wrong email or password.",
  },
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { t, locale } = useLocale();
  const action = mode === "register" ? registerAction : loginAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />

      {mode === "register" && (
        <div>
          <Label htmlFor="displayName">{t(ui.displayName)}</Label>
          <Input
            id="displayName"
            name="displayName"
            required
            minLength={2}
            maxLength={40}
            autoComplete="name"
            placeholder="Ada Lovelace"
          />
        </div>
      )}

      <div>
        <Label htmlFor="email">{t(ui.email)}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@coffee.dev"
        />
      </div>

      <div>
        <Label htmlFor="password">{t(ui.password)}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={
            mode === "register" ? "new-password" : "current-password"
          }
          placeholder="••••••••"
        />
      </div>

      {state?.error && (
        <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {t(errorMessages[state.error] ?? errorMessages.invalid)}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={pending}
        variant={mode === "register" ? "bean" : "primary"}
      >
        {pending
          ? "…"
          : mode === "register"
            ? t(ui.register)
            : t(ui.login)}
      </Button>

      <p className="pt-1 text-center text-sm text-muted">
        {mode === "register" ? (
          <>
            {t(ui.haveAccount)}{" "}
            <Link href="/login" className="font-semibold text-accent hover:underline">
              {t(ui.login)}
            </Link>
          </>
        ) : (
          <>
            {t(ui.noAccount)}{" "}
            <Link
              href="/register"
              className="font-semibold text-accent hover:underline"
            >
              {t(ui.register)}
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
