import { signInAsDemo } from "../support/demo";
import {
  appUrls,
  expect,
  expectNoA11yViolations,
  expectNoHorizontalScroll,
  test,
} from "../support/fixtures";

// RSOS-119: plain-language help everywhere, the glossary, the dispatch explainer, Economics simple
// by default and the collapsed sidebar (icons only, nothing overflowing, remembered).
const base = appUrls.admin;
const url = (p: string) => new URL(p, base).toString();

test.describe("admin clarity", () => {
  test.skip(!base, "No admin URL");
  test.describe.configure({ timeout: 120_000 });

  test("help on hover and focus, page descriptions and the glossary", async ({ page }, info) => {
    await signInAsDemo(page, base!, "Owner");
    await page.goto(url("/requests"));
    await expect(
      page.getByText(
        "Every request ever made, searchable. Use it to look something up, not to work live.",
      ),
    ).toBeVisible();
    // A column explains itself on keyboard focus.
    const about = page.getByRole("button", { name: /^About / }).first();
    await about.focus();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await page.keyboard.press("Escape");
    await expectNoA11yViolations(page);
    await page.goto(url("/glossary"));
    await expect(page.getByRole("heading", { name: "Glossary", level: 1 })).toBeVisible();
    await expect(page.locator("dt")).toHaveCount(11);
    await expect(page.getByText("Share of requests that got a provider.")).toBeVisible();
    await expectNoA11yViolations(page);
    await page.screenshot({ path: info.outputPath("glossary.png"), fullPage: true });
  });

  test("dispatch board explainer and plain lane names", async ({ page }, info) => {
    await signInAsDemo(page, base!, "Dispatcher");
    await page.goto(url("/dispatch"));
    await expect(page.getByText(/Requests move left to right/)).toBeVisible();
    await expect(page.getByRole("heading", { name: /^Needs help/, level: 2 })).toBeVisible();
    await page.screenshot({ path: info.outputPath("dispatch-explainer.png"), fullPage: false });
    await page.getByRole("button", { name: "Got it" }).click();
    await expect(page.getByText(/Requests move left to right/)).toHaveCount(0);
    await page.reload();
    await expect(page.getByText(/Requests move left to right/)).toHaveCount(0);
  });

  test("Economics is simple by default: 3 inputs, 6 results, a verdict", async ({ page }, info) => {
    await signInAsDemo(page, base!, "Owner");
    await page.goto(url("/economics"));
    await expect(page.getByRole("slider")).toHaveCount(3);
    await expect(page.locator("main dl > div")).toHaveCount(6);
    const verdict = page.getByTestId("verdict");
    await expect(verdict).toContainText(/At these numbers .+ a month before team costs\./);
    const before = await verdict.innerText();
    // WebKit ignores fill() on range inputs, so move the slider with the keyboard.
    const cpc = page.getByRole("slider", { name: "Cost per click", exact: true });
    await cpc.focus();
    await page.keyboard.press("End");
    await expect(verdict).not.toHaveText(before);
    await expect(page.getByRole("link", { name: "Advanced" })).toBeVisible();
    await expectNoA11yViolations(page);
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: info.outputPath("economics-simple.png"), fullPage: true });
  });

  test("collapsed sidebar shows icons only with tooltips, and is remembered", async ({
    page,
  }, info) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, "Below 1024px the menu is a drawer");
    await signInAsDemo(page, base!, "Owner");
    await page.goto(url("/"));
    const nav = page.locator("nav[data-collapsed]");
    await nav.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(nav).toHaveAttribute("data-collapsed", "true");
    // Nothing overflows: no element inside is wider than the sidebar.
    const overflow = await nav.evaluate((el) => {
      const w = el.getBoundingClientRect().right;
      return [...el.querySelectorAll("*")].filter((c) => {
        const r = c.getBoundingClientRect();
        const s = getComputedStyle(c);
        return r.width > 0 && r.right > w + 1 && s.position !== "absolute";
      }).length;
    });
    expect(overflow).toBe(0);
    expect(await nav.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await nav.getByRole("link", { name: "Inbox" }).hover();
    await expect(page.getByRole("tooltip")).toContainText("Inbox");
    await page.screenshot({ path: info.outputPath("sidebar-collapsed.png"), fullPage: false });
    await page.reload();
    await expect(nav).toHaveAttribute("data-collapsed", "true");
    await nav.getByRole("button", { name: "Expand the menu" }).click();
    await expect(nav).toHaveAttribute("data-collapsed", "false");
    await page.screenshot({ path: info.outputPath("sidebar-expanded.png"), fullPage: false });
  });
});
