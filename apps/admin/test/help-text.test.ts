import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { GLOSSARY, HELP, helpText } from "@rsos/config/help-text";
import { describe, expect, it } from "vitest";
import en from "../../../packages/i18n/messages/en.json";
import { SECTIONS } from "../src/lib/nav";

// RSOS-119: every navigation item, KPI and table column in the admin explains itself.
const SRC = join(__dirname, "../src");
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : p.endsWith(".tsx") ? [p] : [];
  });
}
const sources = files(SRC).map((f) => ({ f, s: readFileSync(f, "utf8") }));

describe("admin help text", () => {
  it("covers every navigation item and its page", () => {
    for (const s of SECTIONS) {
      expect(helpText(`nav.${s.key}`), `nav.${s.key}`).toBeTruthy();
      expect(helpText(`page.${s.key}`), `page.${s.key}`).toBeTruthy();
    }
  });

  it("uses the owner's exact page descriptions", () => {
    expect(HELP["page.inbox"]).toBe(
      "Requests and messages that need a person to act. Work from the top.",
    );
    expect(HELP["page.economics"]).toBe(
      "A simple calculator: what we spend, what we earn, and whether a city makes money.",
    );
  });

  it("every column header uses HelpTh, with a known id", () => {
    for (const { f, s } of sources) {
      if (f.endsWith("components/help/help.tsx")) continue;
      expect(s.includes('scope="col"'), `${f} has a <th scope="col"> without help`).toBe(false);
      for (const m of s.matchAll(/help="([a-zA-Z_.]+)"/g))
        expect(helpText(m[1]!), `${f}: ${m[1]}`).toBeTruthy();
      for (const m of s.matchAll(/<Help id="([a-zA-Z_.]+)"/g))
        expect(helpText(m[1]!), `${f}: ${m[1]}`).toBeTruthy();
    }
  });

  it("every table column name in the admin messages has an explanation", () => {
    const keys = new Set<string>();
    const walk = (o: unknown) => {
      if (!o || typeof o !== "object") return;
      for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
        if (k === "cols" && v && typeof v === "object") Object.keys(v).forEach((x) => keys.add(x));
        else walk(v);
      }
    };
    walk((en as { admin: unknown }).admin);
    for (const k of keys) expect(helpText(`col.${k}`), `col.${k}`).toBeTruthy();
  });

  it("every KPI tile has help", () => {
    for (const { f, s } of sources)
      for (const m of s.matchAll(/<StatCard\b[^>]*>/gs))
        expect(m[0].includes("help="), `${f}: StatCard without help`).toBe(true);
  });

  it("the glossary has the owner's 11 terms", () => {
    expect(GLOSSARY.map(([, term]) => term)).toEqual([
      "Request",
      "Quote",
      "Booking / picked",
      "Job",
      "Provider",
      "Technician",
      "Dispatcher",
      "Dispatch / manual dispatch",
      "Fill rate",
      "Fee",
      "Market",
    ]);
  });
});
