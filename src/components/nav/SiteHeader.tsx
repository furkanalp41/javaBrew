import { auth } from "@/lib/auth";
import { HeaderNav } from "@/components/nav/HeaderNav";

export async function SiteHeader() {
  const session = await auth();
  return (
    <HeaderNav
      authed={!!session?.user}
      displayName={session?.user?.name ?? undefined}
    />
  );
}
