"use client";

import { Badge } from "@rsos/ui/badge";
import { ProviderLogo } from "@rsos/ui/provider-logo";
import type { BoardCard } from "@/lib/board";
import { ageTone, formatAge } from "@/lib/board-time";

/**
 * One request on the board. The whole card opens the side panel. Its timer reads "45s", "12m 30s",
 * "2h 14m" or "Stale · 2d"; waiting for a quote it turns amber at 3 minutes and red at 10 (with
 * text, never colour alone).
 */
export function BoardCardView({
  card: c,
  now,
  service,
  selected,
  labels,
  onOpen,
  onFocus,
}: {
  card: BoardCard;
  now: number | null;
  service: string;
  selected: boolean;
  labels: Record<string, string>;
  onOpen: () => void;
  onFocus: () => void;
}) {
  const age = now === null ? null : now - c.createdAt;
  const tone = age === null ? null : ageTone(c.lane === "new", age);
  return (
    <button
      type="button"
      data-card={c.id}
      onClick={onOpen}
      onFocus={onFocus}
      aria-label={`${c.code} · ${service}${c.demo ? ` · ${labels.demo}` : ""}`}
      className={`flex w-full flex-col gap-1.5 rounded-xl border bg-card p-3 text-left text-sm shadow-xs hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${selected ? "ring-2 ring-ring" : ""} ${tone === "critical" ? "border-critical" : tone === "warning" ? "border-warning" : ""}`}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span className="font-semibold">
          {c.code} <span className="font-normal text-muted-foreground">· {service}</span>
        </span>
        {age !== null ? (
          <span
            className={`font-mono text-xs tabular-nums ${tone === "critical" ? "font-bold text-critical" : tone === "warning" ? "font-semibold text-warning-strong" : "text-muted-foreground"}`}
          >
            {formatAge(age, { stale: labels.stale! })}
          </span>
        ) : null}
      </span>
      <span className="w-full truncate text-muted-foreground">{c.area}</span>
      {/* RSOS-119: what is happening and what to do, in plain words. */}
      <span
        className={`w-full ${c.lane === "closing" || tone ? "font-medium" : "text-muted-foreground"}`}
      >
        {plainStatus(c, age, labels)}
      </span>
      <span className="flex w-full flex-wrap items-center gap-2">
        {/* RSOS-110: every request says where it came from; Instant book shows its ceiling. */}
        <Badge tone="neutral">
          {c.channel === "phone" ? labels.sourceCall : labels.sourceWebsite}
        </Badge>
        {c.instantMaxCents !== null ? (
          <Badge tone="info">
            {labels.instant?.replace("{price}", String(Math.round(c.instantMaxCents / 100)))}
          </Badge>
        ) : null}
        {c.demo ? <Badge tone="outline">{labels.demo}</Badge> : null}
        {tone ? (
          <Badge tone={tone === "critical" ? "critical" : "warning"}>{labels.waiting}</Badge>
        ) : null}
        {c.quotes ? (
          <span className="text-muted-foreground">
            {labels.quotes?.replace("{count}", String(c.quotes))}
          </span>
        ) : null}
        {c.provider ? (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
            {c.providerLogo ? <ProviderLogo logo={c.providerLogo} size={20} /> : null}
            <span className="truncate">{c.provider}</span>
          </span>
        ) : null}
      </span>
    </button>
  );
}

/** One plain sentence per card: what is happening, and the one thing to do when it needs a hand. */
function plainStatus(c: BoardCard, age: number | null, labels: Record<string, string>): string {
  const min = String(Math.max(1, Math.round((age ?? 0) / 60_000)));
  const fill = (k: string) =>
    (labels[k] ?? "")
      .replace("{min}", min)
      .replace("{count}", String(c.quotes ?? 0))
      .replace("{provider}", c.provider ?? "");
  if (c.lane === "closing") return fill("status.closing");
  if (c.lane === "new" || (c.lane === "quoting" && !c.quotes)) return fill("status.noQuotes");
  if (c.lane === "quoting") return fill("status.quoting");
  if (c.lane === "picked") return fill("status.picked");
  if (c.lane === "en_route") return fill("status.en_route");
  return fill("status.on_site");
}
