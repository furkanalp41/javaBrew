import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Return the signed-in user, or redirect to /login. Pages call this directly
 * (rather than trusting the layout) because App Router renders layouts and
 * pages concurrently — the page must not assume a session exists.
 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}
