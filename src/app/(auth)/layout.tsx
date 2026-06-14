import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/brand/Logo";
import { LocaleToggle } from "@/components/i18n/LocaleToggle";
import { Card } from "@/components/ui/Card";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (session?.user) redirect("/learn");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Logo steaming />
        <LocaleToggle />
      </div>
      <Card className="w-full max-w-md p-6 sm:p-8">{children}</Card>
      <p className="mt-6 max-w-md text-center text-xs text-subtle">
        ☕ JavaBrew — Java Academy · 1 → 300
      </p>
    </main>
  );
}
