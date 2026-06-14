import { auth } from "@/lib/auth";
import { getServerLocale } from "@/lib/locale-server";
import { SiteHeader } from "@/components/nav/SiteHeader";
import { CoffeeMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { ModuleIcon } from "@/components/progress/ModuleIcon";
import { Badge } from "@/components/ui/Badge";
import { MODULES, TOTAL_LEVELS } from "@/lib/curriculum";
import { pick, ui, type Bilingual } from "@/lib/i18n";

const features: { icon: string; title: Bilingual; body: Bilingual }[] = [
  {
    icon: "Binary",
    title: { tr: "Bytecode'dan İçsellere", en: "Bytecode to Internals" },
    body: {
      tr: "javap, class yükleme, JMM, çöp toplama, JIT — JVM'in en derinine.",
      en: "javap, class loading, the JMM, GC, JIT — down to the JVM's core.",
    },
  },
  {
    icon: "Boxes",
    title: { tr: "OOP & İleri Tasarım", en: "OOP & Advanced Design" },
    body: {
      tr: "Kalıtım, generics, record, sealed, desenler ve temiz API tasarımı.",
      en: "Inheritance, generics, records, sealed types, patterns and clean APIs.",
    },
  },
  {
    icon: "Award",
    title: { tr: "Effective Java", en: "Effective Java" },
    body: {
      tr: "Joshua Bloch'un 90 maddesi, derslere işlenmiş ve ustalık seviyesinde.",
      en: "Bloch's 90 items woven through the lessons and a mastery track.",
    },
  },
  {
    icon: "Sparkles",
    title: { tr: "Gerçek Java Çalıştır", en: "Run Real Java" },
    body: {
      tr: "Tarayıcıda kod yaz, izole sandbox'ta derlenip test edilsin.",
      en: "Write code in the browser; it compiles & tests in a sandbox.",
    },
  },
];

export default async function Home() {
  const [session, locale] = await Promise.all([auth(), getServerLocale()]);
  const authed = !!session?.user;

  return (
    <>
      <SiteHeader />

      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:pt-24 text-center">
          <div className="mx-auto mb-6 w-fit">
            <CoffeeMark className="h-16 w-16" steaming />
          </div>
          <Badge tone="primary" className="mb-5">
            ☕ 10 {pick(ui.modules, locale)} · {TOTAL_LEVELS} {pick(ui.level, locale)} · TR / EN
          </Badge>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Java<span className="text-gradient-coffee">Brew</span>
            <span className="block text-2xl font-bold text-muted sm:text-3xl">
              {pick(ui.tagline, locale)}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
            {pick(ui.heroLead, locale)}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {authed ? (
              <ButtonLink href="/learn" size="lg" variant="primary">
                {pick(ui.continueLearning, locale)} →
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/register" size="lg" variant="primary">
                  {pick(ui.startBrewing, locale)} →
                </ButtonLink>
                <ButtonLink href="/login" size="lg" variant="outline">
                  {pick(ui.login, locale)}
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <div key={i} className="card-coffee p-5">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-accent">
                <ModuleIcon name={f.icon} className="h-5 w-5" />
              </div>
              <h3 className="font-bold">{pick(f.title, locale)}</h3>
              <p className="mt-1 text-sm text-muted">{pick(f.body, locale)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* curriculum preview */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-6 text-center text-2xl font-extrabold tracking-tight">
          {locale === "tr" ? "Kavurma Yol Haritası" : "The Roasting Roadmap"}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODULES.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface-2 p-4"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-accent">
                <ModuleIcon name={m.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{pick(m.title, locale)}</p>
                <p className="truncate text-sm text-muted">
                  {pick(m.blurb, locale)}
                </p>
              </div>
              <Badge tone="muted">
                L{m.range[0]}–{m.range[1]}
              </Badge>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <ButtonLink
            href={authed ? "/learn" : "/register"}
            size="lg"
            variant="bean"
          >
            {authed ? pick(ui.continueLearning, locale) : pick(ui.startBrewing, locale)} →
          </ButtonLink>
        </div>
      </section>

      <footer className="mt-8 border-t border-border py-8 text-center text-sm text-subtle">
        ☕ JavaBrew — Java Academy · 1 → 300 ·{" "}
        {locale === "tr"
          ? "staj öncesi gerçek Java"
          : "real Java before your internship"}
      </footer>
    </>
  );
}
