import { markdownToHtml } from "@/lib/markdown";
import { pick, type Locale } from "@/lib/i18n";
import type { Section } from "@/lib/schemas";

export async function LessonBody({
  sections,
  locale,
}: {
  sections: Section[];
  locale: Locale;
}) {
  const rendered = await Promise.all(
    sections.map(async (s) => ({
      heading: pick(s.heading, locale),
      html: await markdownToHtml(pick(s.body, locale)),
    })),
  );

  return (
    <div className="space-y-8">
      {rendered.map((s, i) => (
        <section key={i}>
          <h2 className="mb-2 text-xl font-bold tracking-tight text-foreground">
            {s.heading}
          </h2>
          <div
            className="prose-coffee max-w-none"
            dangerouslySetInnerHTML={{ __html: s.html }}
          />
        </section>
      ))}
    </div>
  );
}
