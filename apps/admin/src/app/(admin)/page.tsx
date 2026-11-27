import { canSee } from "@rsos/config/permissions";
import { phonesEnabled } from "@rsos/config/phones";
import { formatCurrency, type Locale } from "@rsos/i18n";
import { Badge } from "@rsos/ui/badge";
import { EmptyState } from "@rsos/ui/empty-state";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { AutoRefresh } from "@/components/today/auto-refresh";
import { PageTourButton } from "@/components/tours/admin-tours";
import { getAdminContext } from "@/lib/admin";
import { formatAge } from "@/lib/board-time";
import { demoNow } from "@/lib/demo-clock";
import { getToday } from "@/lib/today";
import { BookingSpeed } from "@/components/analytics/booking-analytics";
import { getMetricData, getServiceNames } from "@/lib/booking-metrics";
import { Help, HelpTh, PageIntro } from "@/components/help/help-th";

export const dynamic = "force-dynamic";

/**
 * Today (RSOS-103, replaces the overview): what needs a person now, the ten most urgent items with
 * one action each, today's numbers per market and alerts. Calm and small: no decorative charts.
 */
/** Midnight today in a time zone, as epoch milliseconds. */
function dayStartIn(timeZone: string, now: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date(now));
  const n = (k: string) => Number(parts.find((p) => p.type === k)?.value ?? 0);
  return now - ((n("hour") * 60 + n("minute")) * 60 + n("second")) * 1000;
}

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [t, td, tt, tb, ta, locale, ctx, now, sp] = await Promise.all([
    getTranslations("admin"),
    getTranslations("admin.today"),
    getTranslations("tours.labels"),
    getTranslations("admin.booking"),
    getTranslations("admin.analytics"),
    getLocale(),
    getAdminContext(),
    demoNow(),
    searchParams,
  ]);
  // Booking speed (RSOS-111): real only; staging and previews can include labelled demo rows.
  const includeDemo = ctx.demo && sp.demo === "1";
  const inView = ctx.markets.filter((m) => ctx.selected.includes(m.slug));
  const metrics = await getMetricData({
    markets: inView,
    services: Object.keys(await getServiceNames()),
    from: now - 7 * 86_400_000,
    to: now,
    includeDemo,
  });
  const dayStart = dayStartIn(inView[0]?.timeZone ?? "America/Chicago", now);
  const today = await getToday(ctx, now);
  const stale = { stale: t("dispatch.stale") };
  const age = (since: number) => formatAge(now - since, stale);
  const money = canSee(ctx.role, "finance");
  const name = (slug: string) => ctx.markets.find((m) => m.slug === slug)?.name ?? slug;
  const strip = [
    {
      label: td("strip.needAction"),
      help: "kpi.needAction",
      value: today.needAction,
      hint:
        today.oldestWaiting !== null
          ? td("strip.oldest", { age: age(today.oldestWaiting) })
          : td("strip.none"),
      tone: today.needAction ? "warning" : null,
    },
    // Online booking first (RSOS-110); unanswered calls only when phones are enabled.
    {
      label: td("strip.noQuote"),
      help: "kpi.noQuote",
      value: today.noQuote,
      hint: td("strip.noQuoteHint"),
    },
    {
      // Online now where presence is known (demo supply); otherwise verified providers.
      label: today.days.some((d) => d.online !== null) ? td("strip.online") : td("strip.verified"),
      help: today.days.some((d) => d.online !== null) ? "kpi.online" : "kpi.verified",
      value: today.days.reduce((n, d) => n + (d.online ?? d.verified), 0),
      hint: today.days.map((d) => `${d.name} ${d.online ?? d.verified}`).join(" · "),
    },
    ...(phonesEnabled()
      ? [
          {
            label: td("strip.missedCalls"),
            help: "kpi.missedCalls",
            value: today.missedCalls,
            hint: td("strip.last24h"),
          },
        ]
      : []),
  ];
  return (
    <main id="main" className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6">
      <AutoRefresh />
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("sections.today")}</h1>
          <PageIntro page="today" />
        </div>
        <PageTourButton tour="admin.page.today" label={tt("page")} />
      </header>

      <section aria-labelledby="strip-h" data-tour="today-strip">
        <h2 id="strip-h" className="sr-only">
          {td("strip.title")}
        </h2>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {strip.map((s) => (
            <div
              key={s.label}
              className={`flex flex-col gap-1 rounded-xl border bg-card p-4 ${s.tone === "warning" ? "border-warning" : ""}`}
            >
              <dt className="flex items-center gap-0.5 text-sm text-muted-foreground">
                {s.label}
                <Help id={s.help} term={s.label} />
              </dt>
              <dd className="text-2xl font-semibold tabular-nums">{s.value}</dd>
              <dd className="truncate text-xs text-muted-foreground">{s.hint}</dd>
            </div>
          ))}
        </dl>
      </section>

      <BookingSpeed
        data={metrics}
        now={now}
        dayStart={dayStart}
        tag={includeDemo ? <Badge tone="outline">{tb("demoTag")}</Badge> : undefined}
        names={{
          market: name,
          source: (s) => (ta.has(`sources.${s}`) ? ta(`sources.${s}` as never) : s),
        }}
        toggle={
          ctx.demo ? (
            <p className="mb-3">
              <Link
                href={includeDemo ? "/" : "/?demo=1"}
                className="inline-flex min-h-12 items-center rounded-full border px-4 text-sm underline-offset-2 hover:underline"
              >
                {includeDemo ? tb("excludeDemo") : tb("includeDemo")}
              </Link>
            </p>
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby="urgent-h"
          data-tour="today-urgent"
          className="flex flex-col gap-2"
        >
          <h2 id="urgent-h" className="text-lg font-semibold">
            {td("urgent.title")}
          </h2>
          {today.urgent.length === 0 ? (
            <EmptyState title={td("urgent.emptyTitle")} description={td("urgent.empty")} />
          ) : (
            <ol className="divide-y rounded-xl border bg-card">
              {today.urgent.map((u) => (
                <li key={`${u.reason}-${u.id}`} className="flex items-center gap-3 px-4 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      <span className="tabular-nums">{u.code}</span>
                      <Badge tone="neutral">
                        {u.channel === "phone" ? td("sourceCall") : td("sourceWebsite")}
                      </Badge>
                      {u.demo ? <Badge tone="outline">{t("dispatch.demo")}</Badge> : null}
                      <span className="text-sm font-normal text-muted-foreground">
                        {td(`reasons.${u.reason}`)}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {name(u.market)} · <span className="tabular-nums">{age(u.since)}</span>
                    </p>
                  </div>
                  <Link
                    href={u.href}
                    className="inline-flex min-h-12 shrink-0 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    {td(`do.${u.action}`)}
                    <span className="sr-only"> {u.code}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section
          aria-labelledby="alerts-h"
          data-tour="today-alerts"
          className="flex flex-col gap-2"
        >
          <h2 id="alerts-h" className="text-lg font-semibold">
            {td("alerts.title")}
          </h2>
          <ul className="flex flex-col gap-2 text-sm">
            {today.alerts.stale ? (
              <li className="rounded-xl border border-warning bg-warning-subtle px-4 py-3 text-warning-strong">
                <Link href="/dispatch" className="underline-offset-2 hover:underline">
                  {td("alerts.stale", { count: today.alerts.stale })}
                </Link>
              </li>
            ) : null}
            {today.alerts.emptyMarkets.map((m) => (
              <li
                key={m}
                className="rounded-xl border border-critical bg-critical-subtle px-4 py-3 text-critical-strong"
              >
                {td("alerts.noProviders", { market: m })}
              </li>
            ))}
            {!today.alerts.stale && !today.alerts.emptyMarkets.length ? (
              <li className="rounded-xl border px-4 py-3 text-muted-foreground">
                {td("alerts.none")}
              </li>
            ) : null}
            <li className="px-1 text-xs text-muted-foreground">{td("alerts.webhooks")}</li>
          </ul>
        </section>
      </div>

      <section
        aria-labelledby="numbers-h"
        data-tour="today-numbers"
        className="flex flex-col gap-2"
      >
        <h2 id="numbers-h" className="text-lg font-semibold">
          {td("numbers.title")}
        </h2>
        <div className="overflow-x-auto rounded-xl border" tabIndex={0} aria-labelledby="numbers-h">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-muted-foreground">
              <tr className="h-9">
                <HelpTh help="col.market" className="px-3 font-medium">
                  {td("numbers.market")}
                </HelpTh>
                <HelpTh help="col.requests" className="px-3 text-right font-medium">
                  {td("numbers.requests")}
                </HelpTh>
                <HelpTh help="col.fill" className="px-3 text-right font-medium">
                  {td("numbers.fill")}
                </HelpTh>
                <HelpTh help="col.assign" className="px-3 text-right font-medium">
                  {td("numbers.assign")}
                </HelpTh>
                <HelpTh help="col.completed" className="px-3 text-right font-medium">
                  {td("numbers.completed")}
                </HelpTh>
                {money ? (
                  <HelpTh help="col.fees" className="px-3 text-right font-medium">
                    {td("numbers.fees")}
                  </HelpTh>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y">
              {today.days.map((d) => (
                <tr key={d.slug} className="h-9 tabular-nums">
                  <th scope="row" className="px-3 text-left font-medium">
                    {d.name}
                  </th>
                  <td className="px-3 text-right">{d.requests}</td>
                  <td className="px-3 text-right">
                    {d.requests ? `${Math.round((d.filled / d.requests) * 100)}%` : "–"}
                  </td>
                  <td className="px-3 text-right">
                    {d.medianAssignMs === null ? "–" : formatAge(d.medianAssignMs, stale)}
                  </td>
                  <td className="px-3 text-right">{d.completed}</td>
                  {money ? (
                    <td className="px-3 text-right">
                      {formatCurrency(d.feesCents, locale as Locale)}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">{td("numbers.note")}</p>
      </section>
    </main>
  );
}
