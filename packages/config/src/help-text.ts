/**
 * Plain-language help for the admin (RSOS-119): one short explanation per id, written for a
 * business owner, shown in tooltips (hover, keyboard focus or tap). Everything lives here so it can
 * be edited in one place and translated later. A test fails when a navigation item, KPI or table
 * column has no help id (apps/admin/test/help-text.test.ts).
 *
 * Ids: `nav.<section>`, `page.<section>` (the line under each page title), `kpi.<name>`,
 * `col.<column>`, `lane.<dispatch lane>`, `term.<glossary term>`, `econ.<simple economics>`.
 */

/** The glossary (Help menu > Glossary), also used in tooltips. Order is the reading order. */
export const GLOSSARY = [
  [
    "request",
    "Request",
    "A customer asking for help (for example \"my car won't start, I'm at this address\").",
  ],
  ["quote", "Quote", "A provider's price and arrival time for a request."],
  [
    "booking",
    "Booking / picked",
    "The customer chose a provider (or Instant book chose one). This is when the provider's fee is reserved.",
  ],
  ["job", "Job", "A booked request that the provider is working on or has finished."],
  ["provider", "Provider", "A towing or roadside company on the platform."],
  ["technician", "Technician", "The provider's driver who goes to the customer."],
  [
    "dispatcher",
    "Dispatcher",
    "Our own staff member who watches live requests and steps in when something is stuck (no quotes, a confused customer, a complaint, a safety issue).",
  ],
  [
    "dispatch",
    "Dispatch / manual dispatch",
    "When a dispatcher finds and assigns a provider by hand, because the automatic process did not book one in time.",
  ],
  ["fillRate", "Fill rate", "Share of requests that got a provider."],
  ["fee", "Fee", "What a provider pays us for a job they win."],
  ["market", "Market", "A city we work in."],
] as const;

/** One line under each page title (owner's exact wording for the listed pages). */
const PAGES = {
  today: "What needs your attention right now, and how today is going.",
  inbox: "Requests and messages that need a person to act. Work from the top.",
  dispatch: "A live map and columns showing every open request and where it is in the process.",
  requests: "Every request ever made, searchable. Use it to look something up, not to work live.",
  calls: "Phone calls in and out (shown only when phones are switched on).",
  providers:
    "The tow and roadside companies on the platform: their details, prices, status and performance.",
  recruitment: "Tow companies we want to sign up, and where each one is in the sign-up process.",
  reviews: "Customer ratings and comments about providers.",
  markets: "The cities we work in, and whether each one is ready to go live.",
  pricing: "Our fee per job for each service and city.",
  plans: "Provider subscription plans (Basic, Pro, Featured) and their prices.",
  finance: "Money in: provider fees, plan payments, wallet balances and credits.",
  marketing: "Ad spend and results by city and ad channel.",
  campaign: "Results of the 14-day test in each city, to choose where to launch.",
  economics: "A simple calculator: what we spend, what we earn, and whether a city makes money.",
  team: "Who works in the admin and what each person can see and do.",
  settings: "Platform-wide settings.",
  credits: "Free credit we give providers (signup bonus, goodwill, campaigns) and how it is used.",
  services:
    "The services we offer (tow, jump start, lockout...) and the questions we ask for each.",
  analytics: "How visitors become requests and jobs, by city and source.",
  content: "Website pages and texts you can edit without a developer.",
  status: "Whether each connected service (maps, texts, email, payments) is working.",
  glossary: "The words used in the admin, in plain English.",
  checks: "Warning signs on jobs and this week's spot checks. Clear each one when you've looked.",
} as const;

/** Navigation tooltips: what the page is for, in a few words. */
const NAV = {
  today: "Start here: what needs you now and how today is going.",
  inbox: "Requests and messages that need a person. Work from the top.",
  dispatch: "Live map and columns of every open request. Step in only on cards marked Needs help.",
  requests: "Search every request ever made. For looking things up, not live work.",
  calls: "Phone calls in and out (only when phones are on).",
  providers: "The tow and roadside companies on the platform.",
  recruitment: "Companies we want to sign up, and how far each one has got.",
  reviews: "What customers said about providers.",
  markets: "Our cities, and whether each is ready to go live.",
  pricing: "Our fee per job, per service and city.",
  plans: "Provider plans (Basic, Pro, Featured) and their prices.",
  economics: "Calculator: does a city make money?",
  finance: "Money in: fees, plan payments, wallets and credits.",
  credits: "Free credit for providers and how it is used.",
  services: "The services we offer and the questions we ask.",
  marketing: "Ad spend and results by city and channel.",
  campaign: "The 14-day test in each city, to choose where to launch.",
  analytics: "How visitors become requests and jobs.",
  content: "Edit website pages and texts.",
  team: "Who works in the admin and what they can do.",
  settings: "Platform-wide settings.",
  status: "Is every connected service working?",
} as const;

/** KPI tiles and big numbers. */
const KPI = {
  needAction: "Requests and messages waiting for a person right now. Aim for zero.",
  noQuote:
    "Open requests that have no quote yet. Call nearby providers if one waits more than a few minutes.",
  online: "Providers who can take a job right now.",
  verified: "Providers we checked (insurance, licence) and who can receive requests.",
  missedCalls: "Calls nobody answered in the last 24 hours. Call them back.",
  requests: "Customers who asked for help. Each one is one request.",
  accepted: "Requests where a provider was booked (picked by the customer or assigned by us).",
  adCostPerAccepted:
    "Ad money spent for each booked job. 400 USD of ads and 20 jobs = 20 USD a job.",
  feeRevenue: "What providers paid us in job fees.",
  contribution: "Money in minus ad spend and card fees, before team and fixed costs.",
  fee: "Job fees providers paid us.",
  top_up: "Money providers added to their wallets.",
  credit: "Free credit and refunds given to providers.",
  plan: "Plan payments (Basic, Pro, Featured).",
  jobsWon: "Jobs this provider was booked for.",
  rating: "Average customer stars, 1 to 5.",
  trucks: "Tow trucks and service vehicles the company has.",
  feesPaid: "Job fees this provider has paid us.",
  mrr: "Monthly recurring revenue: what plan subscriptions bring in each month.",
  basic: "Providers on the Basic plan.",
  pro: "Providers on the Pro plan.",
  featured: "Featured slots in use.",
  churn: "Providers who ended their plan in the last 30 days.",
  upgrades: "Providers who moved from Basic to Pro in the last 30 days.",
} as const;

/** Table columns. Shared names (market, status...) have one explanation everywhere. */
const COL = {
  market: "The city.",
  name: "The company's name.",
  status: "Where it is now (for example active, paused, open, done).",
  provider: "The tow or roadside company.",
  service: "What the customer needs: tow, jump start, lockout, flat tire or fuel.",
  code: "The request's short reference, like R-7KQ2.",
  driver: "The customer who asked for help.",
  created: "When it was made.",
  date: "When it happened.",
  type: "What kind of money movement this is.",
  job: "The request this money is for.",
  amount: "How much, in US dollars.",
  trucks: "Tow trucks and service vehicles the company has.",
  rating: "Average customer stars, 1 to 5.",
  online: "Can take a job right now.",
  responseRate: "Of the requests sent to this provider, how many they answered. 9 of 10 = 90%.",
  medianQuote: "Their typical price. Half their quotes are below it, half above.",
  bookingRate: "Of their quotes, how many the customer picked. 3 of 10 = 30%.",
  requests: "Customers who asked for help.",
  fill: "Fill rate: of all requests, how many got a provider. 8 of 10 = 80%.",
  fillRate: "Of all requests, how many got a provider. 8 of 10 = 80%.",
  assign: "Average time from request to a provider being booked.",
  assigned: "Requests where a provider was booked.",
  completed: "Jobs the provider finished.",
  completionRate: "Of booked jobs, how many were finished.",
  fees: "Job fees providers paid us.",
  fee: "Our fee per job for this service: what the provider pays us when they win it.",
  proFee: "The same fee with the Pro plan discount.",
  featured: "The Featured add-on price, per city.",
  range: "The usual customer price range for this service in this city.",
  since: "When this price started.",
  scenario: "Base is our expected case; Strong is if things go better than expected.",
  clicks: "People who clicked our ads.",
  accepted: "Requests where a provider was booked.",
  feeRevenue: "Job fees providers paid us.",
  promotionCredits: "Free credit used by providers to pay fees (a marketing cost).",
  netFeeRevenue: "Job fees minus the free credit used to pay them.",
  bookingFees: "Booking fees customers paid us, after card fees. Zero while the fee is off.",
  contribution: "Money in minus ads and card fees, before team and fixed costs.",
  profit: "What is left after every cost, including fixed costs.",
  adCostPerAccepted: "Ad money spent for each booked job.",
  breakEvenAccepted: "Booked jobs a month needed to cover all costs.",
  day: "The day.",
  sent: "Texts we sent.",
  delivered: "Texts that reached the phone.",
  failed: "Texts that could not be sent.",
  undelivered: "Texts sent but not received (phone off or wrong number).",
  held: "Texts waiting to be sent.",
  blocked: "Texts the carrier blocked.",
  received: "Texts customers sent us.",
  errors: "Problems the text service reported.",
  source: "Where it came from (Google ads, Facebook, the website, a call...).",
  visits: "People who opened the website.",
  calls: "Phone calls.",
  qualified: "Calls long enough to be a real customer.",
  forms: "Request forms sent from the website.",
  spend: "What we spent on ads.",
  perRequest: "Ad money spent for each request.",
  perCompleted: "Ad money spent for each finished job.",
  answerRate: "Calls we answered. 9 of 10 = 90%.",
  toContact: "Time from request to first contact with the customer.",
  toAssigned: "Time from request to a provider being booked.",
  avgPrice: "Average price customers paid the provider.",
  roas: "Return on ad spend: fees earned for each dollar of ads. 3.0 means 3 USD back for every 1 USD.",
  left: "Credit not used yet.",
  expires: "When unused credit runs out.",
  action: "What you can do.",
  actions: "What you can do.",
  granted: "Credit given.",
  used: "Credit providers used to pay fees.",
  expired: "Credit that ran out unused.",
  recipients: "Providers who got the credit.",
  toppedUp: "Providers who later added their own money. A sign the credit worked.",
  jobs: "Jobs paid with this credit.",
  revenue: "Fees we earned from these providers afterwards.",
  outstanding: "Credit given and not used yet. We owe it as free jobs.",
  providers: "Number of providers.",
  channel: "The ad channel (Google, Facebook...).",
  trend: "Up or down compared with the week before.",
  picked: "Customers who picked a provider themselves.",
  paid: "Customers who paid the booking fee (or providers who paid, on plans).",
  refunded: "Booking fees we gave back (provider cancelled, late, or a complaint).",
  net: "Booking fees kept after refunds.",
  rate: "Of the customers who picked, how many paid the booking fee.",
  pays: "What they pay now.",
  willPay: "What they will pay after the change.",
  appliesFrom: "When the new price starts for them.",
  plan: "Basic, Pro or the Featured add-on.",
  basic: "Basic plan price in this city.",
  pro: "Pro plan price in this city.",
  adapter: "Which outside service this uses, or whether it is still simulated.",
  web: "The public website.",
  admin: "This admin.",
  number: "The phone number.",
  group: "The group being compared.",
  landingToSubmit: "Of people who opened a page, how many sent a request.",
  submitToBooked: "Of requests sent, how many got a provider booked.",
  submitted: "Requests sent.",
  quoted: "Requests that got at least one quote.",
  booked: "Requests where a provider was booked.",
  bookedShare: "Of requests, how many got a provider booked.",
  screen: "The step of the request form.",
  reached: "People who got to this step.",
  leftShare: "People who left at this step.",
  lastField: "The last box they touched before leaving.",
  company: "The company's name.",
  contact: "Who we talk to there.",
  stage: "How far they are in signing up.",
  expected: "What the model expected for this period.",
} as const;

/** Dispatch board lanes (RSOS-119 C). */
const LANE = {
  new: "Just arrived. Nothing has happened yet.",
  quoting: "Providers are sending prices. Most requests move on by themselves.",
  picked: "A provider is booked and about to leave.",
  en_route: "The provider is driving to the customer.",
  on_site: "The provider is with the customer.",
  closing:
    "Stuck or late: no quotes, an overdue arrival, or open for more than 2 hours. Step in here.",
  legend:
    "Pins: red is the customer, blue is a provider's base, the moving truck is a provider on the way.",
} as const;

/** Economics, simple view (RSOS-119 D). */
const ECON = {
  budget: "What you plan to spend on ads in this city each month.",
  cpc: "What one ad click costs on average in this city.",
  jobsPer100:
    "Of 100 people who click an ad, how many end up as a booked job. 17 means 25% send a request and 70% of those get booked.",
  jobs: "Booked jobs a month at these numbers.",
  adCostPerJob: "Ad money spent for each booked job.",
  earnPerJob: "Our average fee per job, from the service mix.",
  profitPerJob:
    "What one job leaves after its ad cost and card fees. Green is good, red loses money.",
  monthlyProfit:
    "Everything in minus everything out for the month: ads, card fees, plan income and fixed costs.",
  breakEven: "Jobs a month needed so the city covers its fixed costs.",
  defaults:
    "Fees, service mix, card fees, plans and fixed costs come from the saved model. Change them in Advanced.",
} as const;

const TERM = Object.fromEntries(GLOSSARY.map(([id, , text]) => [id, text])) as Record<
  (typeof GLOSSARY)[number][0],
  string
>;

const prefixed = <P extends string, T extends Record<string, string>>(p: P, o: T) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [`${p}.${k}`, v])) as {
    [K in keyof T & string as `${P}.${K}`]: string;
  };

export const HELP = {
  ...prefixed("nav", NAV),
  ...prefixed("page", PAGES),
  ...prefixed("kpi", KPI),
  ...prefixed("col", COL),
  ...prefixed("lane", LANE),
  ...prefixed("econ", ECON),
  ...prefixed("term", TERM),
};
export type HelpId = keyof typeof HELP;

/** The help text for an id, or null (a dynamic id the file does not cover yet). */
export function helpText(id: string): string | null {
  return (HELP as Record<string, string>)[id] ?? null;
}
