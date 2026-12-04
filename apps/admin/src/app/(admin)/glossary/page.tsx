import { GLOSSARY } from "@rsos/config/help-text";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/help/help";

/** Help menu > Glossary (RSOS-119): the words used in the admin, in plain English. */
export default async function GlossaryPage() {
  const t = await getTranslations("admin.glossary");
  return (
    <main id="main" className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <PageIntro page="glossary" />
      </header>
      <dl className="flex flex-col divide-y rounded-2xl border bg-card">
        {GLOSSARY.map(([id, term, text]) => (
          <div key={id} id={id} className="flex flex-col gap-1 p-4 sm:flex-row sm:gap-6">
            <dt className="font-semibold sm:w-56 sm:shrink-0">{term}</dt>
            <dd className="text-sm">{text}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
