"use client";

import { type EconomicsInputs, jobsPer100Of, simpleEconomics } from "@rsos/core/economics";
import { helpText } from "@rsos/config/help-text";
import { HelpTip } from "@rsos/ui/help-tip";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { inputClass } from "@rsos/ui/input";

type City = { id: string; name: string; inputs: EconomicsInputs; subscriptions: number | null };

/**
 * Economics, simple view (RSOS-119 D): one city at a time, three inputs (monthly ad budget, cost
 * per click, jobs per 100 clicks), six results and a one-sentence verdict. Everything else comes
 * from the city's saved model (Advanced), so the numbers match the full table.
 */
export function SimpleEconomics({ cities }: { cities: City[] }) {
  const t = useTranslations("admin.economics.simple");
  const th = useTranslations("admin.help");
  const f = useFormatter();
  const [cityId, setCityId] = useState(cities[0]?.id ?? "");
  const city = cities.find((c) => c.id === cityId) ?? cities[0];
  const [budget, setBudget] = useState(4000);
  const [cpc, setCpc] = useState(city?.inputs.costPerClick ?? 4);
  const [per100, setPer100] = useState(17);
  const base = useMemo(
    () =>
      city
        ? city.subscriptions === null
          ? city.inputs
          : { ...city.inputs, subscriptionsNet: city.subscriptions }
        : null,
    [city],
  );
  if (!city || !base) return <p className="text-sm">{t("none")}</p>;
  const r = simpleEconomics(base, { budget, costPerClick: cpc, jobsPer100: per100 });
  const usd = (n: number) =>
    f.number(Math.round(n), { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const usd2 = (n: number | null) =>
    n === null ? "–" : f.number(n, { style: "currency", currency: "USD" });
  const tip = (id: string, term: string) => (
    <HelpTip text={helpText(id) ?? ""} label={th("about", { term })} />
  );
  const slider = (
    id: string,
    help: string,
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
    step: number,
    shown: string,
  ) => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-0.5">
          <label htmlFor={id} className="text-sm font-medium">
            {t(`inputs.${id}`)}
          </label>
          {tip(help, t(`inputs.${id}`))}
        </span>
        <span className="font-mono text-lg font-semibold tabular-nums">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="min-h-touch w-full accent-[var(--primary)]"
      />
    </div>
  );
  const profitGood = (r.profitPerJob ?? 0) >= 0;
  const results: [string, string, string, string?][] = [
    ["jobs", "econ.jobs", f.number(Math.round(r.jobs))],
    ["adCostPerJob", "econ.adCostPerJob", usd2(r.adCostPerJob)],
    ["earnPerJob", "econ.earnPerJob", usd2(r.earnPerJob)],
    [
      "profitPerJob",
      "econ.profitPerJob",
      usd2(r.profitPerJob),
      profitGood ? "text-success-strong" : "text-critical-strong",
    ],
    [
      "monthlyProfit",
      "econ.monthlyProfit",
      usd(r.monthlyProfit),
      r.monthlyProfit >= 0 ? "text-success-strong" : "text-critical-strong",
    ],
    [
      "breakEven",
      "econ.breakEven",
      r.breakEvenJobs === null ? t("never") : f.number(Math.ceil(r.breakEvenJobs)),
    ],
  ];
  return (
    <section aria-labelledby="simple-h" className="flex flex-col gap-4">
      <h2 id="simple-h" className="sr-only">
        {t("title")}
      </h2>
      <p className="text-lg font-semibold" aria-live="polite" data-testid="verdict">
        {r.monthlyProfit >= 0
          ? t("verdictGain", { city: city.name, amount: usd(r.monthlyProfit) })
          : t("verdictLoss", { city: city.name, amount: usd(-r.monthlyProfit) })}
      </p>
      <label className="flex max-w-xs flex-col gap-1.5 text-sm font-medium">
        {t("city")}
        <select
          value={city.id}
          onChange={(e) => {
            setCityId(e.target.value);
            const next = cities.find((c) => c.id === e.target.value);
            if (next) setCpc(next.inputs.costPerClick);
          }}
          className={inputClass}
        >
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 rounded-2xl border bg-card p-4 sm:p-5 md:grid-cols-3">
        {slider("budget", "econ.budget", budget, setBudget, 500, 20000, 250, usd(budget))}
        {slider("cpc", "econ.cpc", cpc, setCpc, 0.5, 20, 0.25, usd2(cpc))}
        {slider("jobsPer100", "econ.jobsPer100", per100, setPer100, 1, 50, 1, String(per100))}
      </div>
      <p className="text-xs text-muted-foreground">
        {t("defaults", {
          saved: f.number(jobsPer100Of(city.inputs), { maximumFractionDigits: 1 }),
        })}
      </p>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {results.map(([k, help, value, tone]) => (
          <div key={k} className="flex flex-col gap-1 rounded-xl border bg-card p-4">
            <dt className="flex items-center gap-0.5 text-sm text-muted-foreground">
              {t(`results.${k}`)}
              {tip(help, t(`results.${k}`))}
            </dt>
            <dd className={`text-2xl font-semibold tabular-nums ${tone ?? ""}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm">
        {r.breakEvenJobs === null
          ? t("breakEvenNever")
          : t("breakEvenLine", { jobs: f.number(Math.ceil(r.breakEvenJobs)) })}
      </p>
    </section>
  );
}
