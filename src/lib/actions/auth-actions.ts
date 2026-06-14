"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";

export type AuthState = { error?: string } | undefined;

const registerSchema = z.object({
  displayName: z.string().min(2).max(40),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  locale: z.enum(["tr", "en"]).optional(),
});

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
    locale: formData.get("locale") || undefined,
  });
  if (!parsed.success) return { error: "invalid" };

  const { displayName, password, locale } = parsed.data;
  const email = parsed.data.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "exists" };

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      email,
      displayName,
      passwordHash,
      locale: locale ?? "tr",
      stats: { create: {} },
    },
  });

  try {
    await signIn("credentials", { email, password, redirectTo: "/learn" });
  } catch (error) {
    if (error instanceof AuthError) return { error: "credentials" };
    throw error; // re-throw the NEXT_REDIRECT
  }
  return undefined;
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "")
    .toLowerCase()
    .trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "invalid" };

  try {
    await signIn("credentials", { email, password, redirectTo: "/learn" });
  } catch (error) {
    if (error instanceof AuthError) return { error: "credentials" };
    throw error; // re-throw the NEXT_REDIRECT
  }
  return undefined;
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
