import { helpText } from "@rsos/config/help-text";
import { HelpTip } from "@rsos/ui/help-tip";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/**
 * Admin help (RSOS-119): the "i" for an id from packages/config/src/help-text.ts. Works in server
 * and client components. A missing id is reported (the e2e console check fails on it) and renders
 * nothing.
 */
export function Help({ id, term }: { id: string; term?: string }) {
  const t = useTranslations("admin.help");
  const text = helpText(id);
  if (!text) {
    if (process.env.NODE_ENV !== "production") console.error(`Missing help text: ${id}`);
    return null;
  }
  return <HelpTip text={text} label={t("about", { term: term ?? id.split(".").pop()! })} />;
}

/** A table column header with its explanation. */
export function HelpTh({
  help,
  className,
  children,
}: {
  help: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <th scope="col" className={className}>
      <span className="inline-flex items-center gap-0.5">
        {children}
        <Help id={help} term={typeof children === "string" ? children : undefined} />
      </span>
    </th>
  );
}

/** The one-line description under a page title (owner's wording, RSOS-119 B). */
export function PageIntro({ page }: { page: string }) {
  const text = helpText(`page.${page}`);
  return text ? <p className="text-sm text-muted-foreground">{text}</p> : null;
}
