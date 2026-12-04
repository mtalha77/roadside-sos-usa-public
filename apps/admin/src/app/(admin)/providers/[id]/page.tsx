import { Alert } from "@rsos/ui/alert";
import { Button } from "@rsos/ui/button";
import { inputClass } from "@rsos/ui/input";
import { demoPortal } from "@rsos/core/demo";
import { formatCurrency, type Locale } from "@rsos/i18n";
import { Badge } from "@rsos/ui/badge";
import { LiteMap } from "@rsos/ui/lite-map";
import { ProviderLogo } from "@rsos/ui/provider-logo";
import { StatCard } from "@rsos/ui/stat-card";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlagList } from "@/components/flags/flag-list";
import { ProviderActions } from "@/components/providers/provider-actions";
import { getAdminContext } from "@/lib/admin";
import { getProfileFlags } from "@/lib/flags";
import { getJobChecks } from "@/lib/job-checks";
import { demoNow } from "@/lib/demo-clock";
import { setProviderStatusAction } from "@/lib/provider-status-actions";
import { demoDocuments, demoProviderFromId } from "@/lib/providers";
import { getServerSupabase } from "@/lib/supabase/server";
import { Help } from "@/components/help/help";

export const dynamic = "force-dynamic";
const card = "rounded-2xl border bg-card p-4 sm:p-5";

async function load(id: string) {
  const [ctx, now] = await Promise.all([getAdminContext(), demoNow()]);
  const demo = ctx.demo ? demoProviderFromId(id) : null;
  if (demo) {
    const portal = demoPortal(now, { marketSlug: demo.marketSlug, providerSlug: demo.slug });
    return { now, kind: "demo" as const, demo, portal, real: null, ledger: [], flagged: false };
  }
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = await getServerSupabase();
  const [{ data }, { data: ledger }, { data: flags }, customerFlags, checks] = await Promise.all([
    supabase.from("providers").select("id, name, status, status_reason").eq("id", id).maybeSingle(),
    // RSOS-115: the provider's wallet timeline (money staff only, by RLS).
    supabase
      .from("wallet_ledger")
      .select("id, created_at, kind, balance, amount_cents, note")
      .eq("provider_id", id)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase.from("provider_review_flags").select("id").eq("provider_id", id).eq("status", "open"),
    // Flags (owner decision 3): what customers reported about this provider.
    getProfileFlags({ providerId: id }),
    // RSOS-117: warning signs on this provider's jobs.
    getJobChecks(
      ctx.markets.map((m) => m.id),
      id,
    ),
  ]);
  return data
    ? {
        now,
        kind: "real" as const,
        demo: null,
        portal: null,
        real: data,
        ledger: ledger ?? [],
        flagged: (flags ?? []).length > 0,
        flags: customerFlags,
        jobFlags: checks.flags,
      }
    : null;
}

/**
 * Provider detail (RSOS-075): company, team, trucks, area, documents, performance, wallet,
 * reviews, notes and activity, with actions (approve, pause, suspend, credit, message, view as).
 */
export default async function ProviderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const [t, tw, tf, tc, locale, data] = await Promise.all([
    getTranslations("admin.providers"),
    getTranslations("admin.credits.timeline"),
    getTranslations("admin.flags"),
    getTranslations("admin.checks"),
    getLocale(),
    load(decodeURIComponent(id)),
  ]);
  if (!data) notFound();
  const money = (c: number) => formatCurrency(c, locale as Locale);
  const date = new Intl.DateTimeFormat(locale === "es" ? "es-US" : "en-US", {
    dateStyle: "medium",
  });
  const name = data.demo?.name ?? data.real?.name ?? "";
  const status = data.real?.status ?? "active";
  const actions = (
    <ProviderActions
      labels={Object.fromEntries(
        [
          "actions",
          "approve",
          "pause",
          "suspend",
          "credit",
          "message",
          "viewAs",
          "done",
          "note",
          "addNote",
        ].map((k) => [k, t(`act.${k}`)]),
      )}
    />
  );
  if (data.kind === "real")
    return (
      <main id="main" className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6">
        <header className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{name}</h1>
          <Badge tone="info">{t(`statuses.${status}`)}</Badge>
          <Badge tone="info">{t("real")}</Badge>
        </header>
        {data.real?.status_reason ? (
          <p className="text-muted-foreground">{data.real.status_reason}</p>
        ) : null}
        <p className="text-sm text-muted-foreground">{t("realPending")}</p>
        {sp.done ? (
          <Alert
            tone="success"
            title={tw(`status.done.${sp.done === "active" ? "active" : "paused"}`)}
          />
        ) : null}
        {sp.error ? <Alert tone="critical" title={tw("status.error")} /> : null}
        {data.real && data.real.status !== "active" ? (
          <form action={setProviderStatusAction}>
            <input type="hidden" name="provider" value={data.real.id} />
            <input type="hidden" name="status" value="active" />
            <Button type="submit">{tw("status.approve")}</Button>
            <p className="mt-1 text-sm text-muted-foreground">{tw("status.approveHint")}</p>
          </form>
        ) : data.real ? (
          <form action={setProviderStatusAction} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="provider" value={data.real.id} />
            <input type="hidden" name="status" value="paused" />
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              {tw("status.reason")}
              <input name="reason" required minLength={3} maxLength={300} className={inputClass} />
            </label>
            <Button type="submit" variant="outline">
              {tw("status.pause")}
            </Button>
          </form>
        ) : null}
        <section className={card} aria-labelledby="wallet-h">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 id="wallet-h" className="font-semibold">
              {tw("ledger")}
            </h2>
            <Link
              href="/credits#grant"
              className="inline-flex min-h-12 items-center text-sm underline"
            >
              {tw("grantLink")}
            </Link>
          </div>
          {data.flagged ? (
            <Alert tone="warning" title={tw("flagged")}>
              <Link href="/credits#flags" className="underline">
                {tw("review")}
              </Link>
            </Alert>
          ) : null}
          {data.ledger.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tw("noLines")}</p>
          ) : (
            <ul className="divide-y text-sm">
              {data.ledger.map((l) => (
                <li key={l.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    {tw(`kinds.${l.kind}` as never)}
                    {l.note ? ` · ${l.note}` : ""}
                  </span>
                  <span className="tabular-nums text-muted-foreground">
                    {l.amount_cents > 0 ? "+" : ""}
                    {money(l.amount_cents)} · {date.format(Date.parse(l.created_at))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        {actions}
        <section className={card} aria-labelledby="jc-h">
          <h2 id="jc-h" className="mb-2 font-semibold">
            {tc("providerTitle", { count: data.jobFlags.length })}
          </h2>
          {data.jobFlags.length === 0 ? (
            <p className="text-sm">{tc("flags.none")}</p>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {data.jobFlags.map((f) => (
                <li key={f.id}>{tc(`kinds.${f.kind}` as never)}</li>
              ))}
            </ul>
          )}
          <Link
            href="/inbox/checks"
            className="mt-2 inline-block text-sm underline underline-offset-4"
          >
            {tc("open")}
          </Link>
        </section>
        <FlagList
          flags={data.flags}
          back={`/providers/${data.real.id}`}
          title={tf("providerTitle")}
          showCode
          canResolve={false}
        />
      </main>
    );
  const p = data.portal!;
  const won = p.history.filter((j) => j.status === "won");
  const docs = demoDocuments(id, data.now);
  return (
    <main id="main" className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6">
      <header className="flex flex-wrap items-center gap-3">
        {data.demo ? <ProviderLogo logo={data.demo.logo} size={48} /> : null}
        <h1 className="text-2xl font-semibold">{name}</h1>
        <Badge tone="success">{t(`statuses.${status}`)}</Badge>
        <Badge tone="outline">{t("demo")}</Badge>
      </header>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          help={<Help id="kpi.jobsWon" />}
          label={t("jobsWon")}
          value={String(won.length)}
        />
        <StatCard
          help={<Help id="kpi.rating" />}
          label={t("rating")}
          value={p.provider.rating?.toFixed(1) ?? "—"}
        />
        <StatCard
          help={<Help id="kpi.trucks" />}
          label={t("trucks")}
          value={String(p.provider.trucks)}
        />
        <StatCard
          help={<Help id="kpi.feesPaid" />}
          label={t("feesPaid")}
          value={money(won.reduce((a, j) => a + j.feeCents, 0))}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4">
          <section className={card} aria-labelledby="team-h">
            <h2 id="team-h" className="mb-2 font-semibold">
              {t("team")}
            </h2>
            <ul className="divide-y text-sm">
              {p.team.map((m) => (
                <li key={m.id} className="flex justify-between gap-2 py-2">
                  <span>
                    {m.name} · {t(`roles.${m.role}`)}
                  </span>
                  <span className="text-muted-foreground">{m.truck}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className={card} aria-labelledby="area-h">
            <h2 id="area-h" className="mb-2 font-semibold">
              {t("area")}
            </h2>
            <LiteMap
              label={t("area")}
              points={[{ id: "base", ...p.provider.home, kind: "provider", label: name }]}
              radius={{ center: p.provider.home, miles: 20 }}
            />
          </section>
          <section className={card} aria-labelledby="docs-h">
            <h2 id="docs-h" className="mb-2 font-semibold">
              {t("documents")}
            </h2>
            <ul className="divide-y text-sm">
              {docs.map((d) => (
                <li key={d.kind} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>{t(`docs.${d.kind}`)}</span>
                  <span className="text-muted-foreground">
                    {t("expires")} {date.format(d.expires)} · {t(`states.${d.state}`)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className={card} aria-labelledby="jobs-h">
            <h2 id="jobs-h" className="mb-2 font-semibold">
              {t("recent")}
            </h2>
            <ul className="divide-y text-sm">
              {p.history.slice(0, 8).map((j) => (
                <li key={j.id + j.at} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    {j.code} · {j.area}
                  </span>
                  <span className="tabular-nums text-muted-foreground">
                    {money(j.priceCents)} · {date.format(j.at)}
                    {j.rating ? ` · ★ ${j.rating}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="flex flex-col gap-4">{actions}</div>
      </div>
    </main>
  );
}
