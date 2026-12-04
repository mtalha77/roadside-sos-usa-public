# RSOS-119: Admin clarity (plain-language help everywhere, simple Economics, sidebar fix)

Project: Road Rescue SOS. Repository: github.com/mtalha77/roadside-sos-usa
Copy into the repo as `docs/batches/rsos-admin-clarity.md`. Run as the next ticket after the current one. Same rules as before: own branch and pull request into `staging`, CI green, squash-merge yourself, merge to `main` only in the weekly release, no questions, secrets never printed. Before and after screenshots (1440px and 375px, light and dark, sidebar open and collapsed) in the pull request.

## Why

The owner, who is not technical, cannot tell what Dispatch, Requests, Dispatcher and Recruitment mean or how they differ, and finds the Economics model too complex. Every admin screen must explain itself in plain English, without a manual.

## A. Help on hover, everywhere

- Every navigation item, page title, card, KPI, table column header, filter, status badge, button with a non-obvious action, and form field gets a short explanation: a small "i" icon (or the label itself) shows a tooltip on hover and on keyboard focus, and on tap on mobile.
- Tooltip text: 1 or 2 short sentences, plain English, no jargon, written for a business owner. Include an example where it helps ("Fill rate: of all requests, how many got a provider. 8 of 10 = 80%.").
- All help text lives in one file (`packages/config/src/help-text.ts`), keyed by id, so it can be edited in one place and translated later. A lint/test fails if a KPI, column or nav item has no help id.
- Each page has a one-line description under its title (what this page is for, in plain words) and the existing "?" tour button.
- Accessible: tooltips work with keyboard and screen readers, do not hide content needed to act, and respect reduced motion.

## B. Plain names and page descriptions (use these exact texts)

| Page            | Short description under the title                                                              |
| --------------- | ---------------------------------------------------------------------------------------------- |
| Today           | What needs your attention right now, and how today is going.                                   |
| Inbox           | Requests and messages that need a person to act. Work from the top.                            |
| Dispatch board  | A live map and columns showing every open request and where it is in the process.              |
| Requests        | Every request ever made, searchable. Use it to look something up, not to work live.            |
| Calls           | Phone calls in and out (shown only when phones are switched on).                               |
| Providers       | The tow and roadside companies on the platform: their details, prices, status and performance. |
| Recruitment     | Tow companies we want to sign up, and where each one is in the sign-up process.                |
| Reviews         | Customer ratings and comments about providers.                                                 |
| Markets         | The cities we work in, and whether each one is ready to go live.                               |
| Pricing         | Our fee per job for each service and city.                                                     |
| Plans & pricing | Provider subscription plans (Basic, Pro, Featured) and their prices.                           |
| Finance         | Money in: provider fees, plan payments, wallet balances and credits.                           |
| Marketing       | Ad spend and results by city and ad channel.                                                   |
| Test campaign   | Results of the 14-day test in each city, to choose where to launch.                            |
| Economics       | A simple calculator: what we spend, what we earn, and whether a city makes money.              |
| Team & roles    | Who works in the admin and what each person can see and do.                                    |
| Settings        | Platform-wide settings.                                                                        |

Add a "Glossary" item in the help menu with these terms, also used in tooltips:

- **Request:** a customer asking for help (for example "my car won't start, I'm at this address").
- **Quote:** a provider's price and arrival time for a request.
- **Booking / picked:** the customer chose a provider (or Instant book chose one). This is when the provider's fee is reserved.
- **Job:** a booked request that the provider is working on or has finished.
- **Provider:** a towing or roadside company on the platform.
- **Technician:** the provider's driver who goes to the customer.
- **Dispatcher:** our own staff member who watches live requests and steps in when something is stuck (no quotes, a confused customer, a complaint, a safety issue).
- **Dispatch / manual dispatch:** when a dispatcher finds and assigns a provider by hand, because the automatic process did not book one in time.
- **Fill rate:** share of requests that got a provider.
- **Fee:** what a provider pays us for a job they win.
- **Market:** a city we work in.

## C. Dispatch board: make it obvious

- Above the board, a 1-line explainer that can be dismissed: "Requests move left to right: New → Quoting → Booked → On the way → On site → Done. Most move by themselves. Step in only on cards marked Needs help."
- Rename lanes to plain words: **New**, **Getting quotes**, **Booked**, **On the way**, **On site**, **Needs help** (replaces "Needs closing"; anything stuck or late).
- Each card shows in plain words what is happening and what to do: "No quotes yet, 4 min. Call nearby providers?" with the one action button.
- A legend tooltip on the map pins (customer, provider, truck moving).

## D. Economics: simple by default

Replace the default view with a **Simple** view; keep the full model under an "Advanced" toggle (Owner only).

**Simple view, one city at a time (city picker at top):**

Three inputs only, each with a slider and a tooltip:

1. **Monthly ad budget** (default 4,000 USD)
2. **Cost per click** (default from the city)
3. **Jobs per 100 clicks** (default 17, which is 25% of clicks become requests × 70% get booked)

Everything else uses the saved defaults (fees, service mix, card fees, plans, fixed costs) and shows as small grey text "using defaults, change in Advanced".

Results, big and plain, each with a tooltip:

- **Jobs per month**
- **Ad cost per job**
- **We earn per job** (average fee)
- **Profit per job** (green if positive, red if negative)
- **Monthly profit** after ads, card fees, plan income and fixed costs
- **Break-even:** "You need about X jobs a month to cover fixed costs."

A one-sentence verdict at the top: "At these numbers San Antonio makes about 1,825 USD a month before team costs." Numbers must match RSOS-113 for the same inputs (unit test).

## E. Sidebar collapse bug

- When the sidebar is collapsed: show icons only, no text overflowing, no clipped labels, no horizontal scroll. Each icon shows its label in a tooltip on hover and focus. Group headings hide. The user's name and role become an avatar with a tooltip.
- Collapse state is remembered per user. Works at every width from 1024px up; below 1024px the sidebar becomes a slide-in drawer.
- Visual test (Playwright screenshot comparison) for collapsed and expanded states in light and dark.

## Acceptance

- Every nav item, KPI and table column has a tooltip (test enforces it).
- Glossary page exists and matches section B.
- Economics Simple view shows 3 inputs and 6 results; numbers match RSOS-113.
- Sidebar collapsed shows no overflowing text (visual test).
- Screenshots of Dispatch board with the explainer, Economics Simple, and the collapsed sidebar.
