/**
 * Go-to-market playbook — research compiled December 2026.
 *
 * Figures from secondary sources are marked "verify". Fee schedules and ad
 * costs move; re-check anything you are about to spend money on.
 */

export interface PlaybookNote {
  kind: "note" | "warn" | "legal";
  text: string;
}

export interface PlaybookSection {
  id: "channels" | "ads" | "clinics" | "setup";
  label: string;
  lead: string;
  blocks: PlaybookBlock[];
}

export type PlaybookBlock =
  | { type: "points"; heading: string; items: string[] }
  | { type: "table"; heading: string; columns: string[]; rows: string[][] }
  | { type: "notes"; heading?: string; items: PlaybookNote[] };

export const PLAYBOOK_HEADLINE =
  "Lead with your own site and Etsy, build the clinic and crematory channel by hand, and keep Google Ads small and Search-only until the site proves a conversion rate.";

export const PLAYBOOK_SECTIONS: PlaybookSection[] = [
  {
    id: "channels",
    label: "Where to sell",
    lead:
      "Etsy is the best first marketplace — it has the buyers you lack. Your own site keeps the margin. Everything else waits.",
    blocks: [
      {
        type: "table",
        heading: "Etsy fees, US seller (2026 — verify in Shop Manager before pricing)",
        columns: ["Fee", "Rate", "Notes"],
        rows: [
          ["Listing", "$0.20 per listing", "Renews every 4 months and on each sale"],
          ["Transaction", "6.5%", "On item price + shipping + gift wrap"],
          ["Payment processing", "3% + $0.25", "On the order total"],
          ["Shop setup", "$15 one-time", "New US shops, since Sept 2024"],
          [
            "Offsite Ads",
            "15% under $10k / 12% at or above",
            "Capped at $100 per order. 30-day attribution",
          ],
          ["Etsy Plus", "$10/month", "Optional — skip it at your volume"],
        ],
      },
      {
        type: "table",
        heading: "What Etsy actually keeps",
        columns: ["Your price", "Standard fees", "% of sale", "With Offsite Ads 15%", "Total %"],
        rows: [
          ["$20", "$2.35", "11.8%", "$5.35", "26.8%"],
          ["$50", "$5.20", "10.4%", "$12.70", "25.4%"],
          ["$100", "$9.95", "10.0%", "$24.95", "25.0%"],
        ],
      },
      {
        type: "notes",
        items: [
          {
            kind: "warn",
            text:
              "The $10,000 threshold is a one-way door. Cross $10k in item sales in any rolling 365 days and Offsite Ads become mandatory at 12% for the life of the shop — even if sales later fall. Opt out now (Shop Manager → Settings → Offsite Ads) and raise prices 5–8% before you approach it.",
          },
          {
            kind: "warn",
            text:
              "Etsy's Creativity Standards (June 2025) require items made with personal machines to come from your own design, with stricter scrutiny of template-based work. Do not sell anything built on purchased laser SVG bundles. Keep your design files and process video as appeal evidence.",
          },
          {
            kind: "note",
            text:
              "If you ever outsource frame building or anodizing, Etsy requires you to disclose that production partner on your shop page. You and anyone you employ directly are not production partners.",
          },
          {
            kind: "note",
            text:
              "At $20 the fixed $0.45 hurts most. Treat $14–$25 pieces as add-ons and entry points, not standalone profit. The Keepsake Case is what has to carry the shop.",
          },
        ],
      },
      {
        type: "table",
        heading: "Other channels",
        columns: ["Channel", "Cost", "Verdict"],
        rows: [
          ["Your own site", "~2.9% + $0.30 card processing", "Core channel — but it has no traffic of its own"],
          ["Etsy", "~10–12%, or ~25% on Offsite Ads orders", "Launch month 1"],
          ["Amazon Handmade", "15% referral fee", "Month 3–6, and only for 3–5 standardised SKUs"],
          [
            "Faire Direct",
            "0% on retailers you invite (15% on open marketplace)",
            "Use Direct for the clinic edition — net terms and easy reorders at no commission",
          ],
          ["Pinterest", "Free organically", "Start month 2 — long pin lifespan, people plan memorials there"],
          ["TikTok Shop", "~6–8% plus affiliate cuts", "Low priority — impulse format fights a proof-first product"],
          ["eBay", "Higher final-value fees", "Skip — deal-hunting audience"],
        ],
      },
      {
        type: "points",
        heading: "Two buyers, not one",
        items: [
          "The grieving owner buys days to months later and researches slowly — Etsy long-tail, Google Search, Pinterest and the family guide reach them.",
          "The friend or coworker buys fast and cares about the delivery date — Etsy and Amazon reach them, and they need a visible arrival estimate.",
          "Etsy search is saturated: roughly 306,000 listings against about 1,100 monthly searches for the head term. Rank on material-specific long tail — \"collar display shadow box\", \"slate paw print memorial\" — never \"pet memorial gift\".",
          "Expect a lower review rate than ordinary gift categories. Grieving buyers often do not come back to review. Ask by hand-written card in the box, then once by message 7–10 days after delivery.",
        ],
      },
    ],
  },
  {
    id: "ads",
    label: "Google Ads",
    lead:
      "Search only, built to work without remarketing. Budget $200/month to learn, $500/month as the steady state. Assume the first 60–90 days lose money.",
    blocks: [
      {
        type: "table",
        heading: "Budget scenarios (assumes $2.50 CPC, $85 average order)",
        columns: ["Monthly", "Clicks", "Orders @2%", "Orders @3.5%", "Cost per order", "Mix"],
        rows: [
          ["$200", "~80", "1–2", "~3", "$125 → $71", "100% Search: 3 ad groups + brand"],
          ["$500", "~200", "~4", "~7", "$125 → $71", "70% Search, 25% Shopping, 5% brand"],
          ["$1,500", "~600", "~12", "~21", "$125 → $71", "55% Search, 35% Shopping, 10% local + seasonal"],
        ],
      },
      {
        type: "notes",
        items: [
          {
            kind: "warn",
            text:
              "Break-even on an $85 order is roughly $55 after materials and shipping. At a 2% conversion rate paid search costs more than the first order earns — it only works once repeat purchases and word of mouth are counted, or once conversion passes about 4.5%.",
          },
          {
            kind: "note",
            text:
              "No reliable published search volume or CPC exists for pet-memorial gift terms. Pull your own numbers from Keyword Planner (free inside an Ads account) for the US and then the Chicago DMA before committing a budget.",
          },
        ],
      },
      {
        type: "table",
        heading: "Ad groups — one per thing the family came home with",
        columns: ["Ad group", "Example keywords", "Lands on"],
        rows: [
          ["Clay paw print display", "clay paw print frame · paw print shadow box · claypaws frame", "Keepsake Case"],
          ["Ink paw / nose print", "nose print engraving · engrave my dog's paw print", "Actual-ink paw tag"],
          ["Fur keepsake", "pet fur keepsake frame · dog fur memorial", "Fur box / fur window"],
          ["Collar display", "dog collar memorial display · collar shadow box", "Collar holder board"],
          ["Memorial ornament (Oct–Dec)", "pet memorial ornament · rainbow bridge ornament", "Ornament, with ship-by dates"],
          ["Sympathy gift", "sympathy gift loss of dog · pet loss gift for coworker", "Gift page"],
        ],
      },
      {
        type: "points",
        heading: "Negative keywords from day one",
        items: [
          "free, DIY, how to make, printable, template, SVG, kit",
          "cremation, cremation near me, urn, euthanasia, vet near me",
          "poem, quotes, jobs, wholesale (in the consumer campaign)",
        ],
      },
      {
        type: "notes",
        heading: "Grief is a sensitive category — build the account to survive it",
        items: [
          {
            kind: "warn",
            text:
              "Google restricts advertiser-curated audiences (remarketing, Customer Match, custom segments, lookalikes) for personal-hardship categories, and a June 2026 update flagged possible serving restrictions for Demand Gen. Keyword targeting is never restricted. Build everything assuming remarketing will not be available.",
          },
          {
            kind: "note",
            text:
              "Never imply you know what happened. Not \"Sorry you lost your dog\" — instead \"Hand-engraved slate frame for your vet's clay paw print. Free proof before we cut.\" No countdown timers, no SALE on memorial items, no last-chance copy. The humane version is also the compliant one.",
          },
          {
            kind: "note",
            text:
              "Skip Performance Max and Demand Gen until you have 30+ conversions a month and $1,500+ to spend. On a new account they spend on Display and YouTube inventory you cannot control.",
          },
        ],
      },
      {
        type: "points",
        heading: "Geography",
        items: [
          "National Search for products, set to \"Presence: people in your targeted locations\" — not \"interest in\".",
          "A small separate campaign at 25–30 miles around Schaumburg for \"pet memorial Schaumburg\", \"paw print keepsake Chicago\" and free local pickup. Local converts better.",
          "A brand campaign at $1–$3/day once clinics start handing out cards, so your own name is not bought out from under you.",
        ],
      },
      {
        type: "points",
        heading: "Reaching clinics through Google: mostly don't",
        items: [
          "B2B search volume is tiny and practice managers buy through distributors, peers and conference reps. Direct outreach wins accounts.",
          "A $50–$100/month catch campaign is still worth it: \"clay paw print kits bulk\", \"pet memorial products for veterinary clinics\", \"comfort room supplies veterinary\".",
          "Send those clicks to /clinics, and count a sample-kit request as the conversion. One request a month is a good result.",
        ],
      },
    ],
  },
  {
    id: "clinics",
    label: "Vet channel",
    lead:
      "This is where a one-person workshop actually wins. It is hand-to-hand, not advertising — and your no-commission stance is a legal asset, not a handicap.",
    blocks: [
      {
        type: "points",
        heading: "Who decides",
        items: [
          "Practice manager or hospital administrator — controls purchasing and signs.",
          "Lead end-of-life technician or CSR lead — the champion. They run the room and make the clay prints. Win them first.",
          "Owner or medical director — approves anything client-facing carrying the clinic's name, and cares about ethics.",
          "Independents and in-home euthanasia vets decide in about 2–8 weeks. Corporate groups take months if they buy at all — start with independents.",
        ],
      },
      {
        type: "table",
        heading: "Who you are up against",
        columns: ["Them", "How they win clinics", "Your counter"],
        rows: [
          [
            "Positive Impressions / ClayPaws",
            "25 years in practices; kits around $4.54–$4.67 each at volume; framed as grief protocol; refer-a-clinic rewards",
            "Don't compete with the kit — complement it. Every print they make is a future case of yours",
          ],
          [
            "Lamcraft",
            "Cheap laminated cards, free logo imprint on a first 100-piece order",
            "They own the free card in the bag. You own the heirloom",
          ],
          [
            "Textured Memories / Pactile",
            "\"Capture it now, give families access when they're ready\" — defers the decision out of the room",
            "Copy the structure, not the product: the card keeps, the pitch doesn't",
          ],
          [
            "Spawts",
            "Sells clinics on earning a margin",
            "The ethical contrast is your pitch: no money flows either way",
          ],
        ],
      },
      {
        type: "notes",
        heading: "The legal ground your no-fee design stands on",
        items: [
          {
            kind: "legal",
            text:
              "AVMA Principles: a veterinarian \"should not offer or receive any financial incentive solely for the referral of a patient\". Some state boards adopt the Principles by reference. Your program pays nothing, so this is clean.",
          },
          {
            kind: "legal",
            text:
              "Illinois 225 ILCS 115/25(AA) makes \"promotion of the sale of … goods … in any manner to exploit the client for financial gain of the veterinarian\" a ground for discipline, with fines up to $10,000 per violation. Paying clinics per referral would invite exactly this question.",
          },
          {
            kind: "legal",
            text:
              "Pennsylvania 49 Pa. Code §31.21 names cremation and burial vendors specifically: no commission, rebate or referral fee without full client disclosure. If you ever recruit clinics outside Illinois, have counsel check that state.",
          },
          {
            kind: "legal",
            text:
              "Open question — the wholesale clinic edition. A clinic reselling at a markup is not a referral fee, but it still creates financial gain from goods promoted to clients. Lowest risk first: (1) the clinic gifts it, absorbed into the euthanasia fee; (2) resells at a modest, disclosed markup; (3) hands out an order card and the family buys direct. Have an Illinois attorney with practice-act experience review the terms before launch.",
          },
        ],
      },
      {
        type: "points",
        heading: "The outreach run",
        items: [
          "Build a list of 40–60 independents plus every in-home euthanasia and hospice vet within 30 miles, plus crematories and aquamation providers.",
          "Sample kit, $25–$40 each: one finished Keepsake Case around a sample clay print, five order cards, a one-page \"how it works for your team\", and the printed family guide.",
          "Visit mid-afternoon Tuesday to Thursday, never during the appointment rush. Leave it with the practice manager. Email at 5 days, phone at 14.",
          "Give non-financial value: a staff lunch-and-learn on what families can keep, a comfort-room guide, a free engraved plaque for the clinic's own losses. Keep gifts modest and unconditional — never tied to referral volume.",
          "Crematories are not bound by veterinary practice acts and already have the family. Offer them Faire Direct at 0% commission.",
        ],
      },
      {
        type: "notes",
        heading: "Social and local",
        items: [
          {
            kind: "warn",
            text:
              "Meta removed sensitive-topic targeting in 2022, removed detailed-targeting exclusions in March 2025, and stopped delivering ad sets using retired interests in January 2026. There is no \"pet death\" life event to target, and ad copy must not imply the viewer has a sensitive personal attribute. Organic reels first; paid only after 20+ reviews.",
          },
          {
            kind: "note",
            text:
              "A workshop with no walk-in retail may not qualify for a Google Business Profile — appointment-only pickup is a grey area and a suspended profile is hard to recover. Read the current guidelines before creating one. Either way you can rank organically with a local page per suburb.",
          },
          {
            kind: "note",
            text:
              "The free family guide is the highest-leverage asset you have: it is SEO, it is what clinics hand out, and it is why support groups will talk to you. Keep it genuinely non-promotional — that is precisely why it gets handed out.",
          },
        ],
      },
    ],
  },
  {
    id: "setup",
    label: "Before you spend",
    lead: "None of the above should get a dollar until these exist.",
    blocks: [
      {
        type: "table",
        heading: "Pre-spend checklist",
        columns: ["Item", "Detail", "Cost"],
        rows: [
          ["Illinois LLC", "Articles of Organization, form LLC-5.5", "$150 + $75/year"],
          ["EIN", "IRS online", "Free"],
          ["Sales tax registration", "Form REG-1 on MyTax Illinois", "Free"],
          ["Sales tax rate", "State 6.25%; Schaumburg combined runs about 10–10.5% by ZIP", "Verify by address"],
          ["Domain + email", "Buy the domain now; email on your own domain", "~$10–$25/yr + monthly"],
          ["Checkout", "Stripe Checkout, or Shopify Buy Button", "~2.9% + $0.30"],
          ["GA4 + Tag Manager", "purchase, add_to_cart, begin_checkout, proof_request", "Free"],
          ["Ads conversion tracking", "Import GA4 purchase or use the Ads tag", "Free"],
          ["Merchant Center", "Free product listings; \"from\" price for made-to-order", "Free"],
          ["Meta Pixel", "Install now even if ads are months away", "Free"],
          ["Village of Schaumburg", "Home-occupation rules: laser equipment, customer pickup", "Check"],
        ],
      },
      {
        type: "points",
        heading: "Days 1–30 · foundation (~$600–$1,000)",
        items: [
          "LLC, EIN, REG-1, business bank account, domain, email.",
          "Launch the site with 8–12 products around the four entry points. Analytics, conversion tag, pixel, Merchant Center free listings.",
          "Open Etsy ($15 setup) with 15–20 listings. Opt out of Offsite Ads. Your own photography only.",
          "Publish the family guide as a web page and a PDF; print 250 copies (~$100–$150).",
          "Build 10 clinic sample kits (~$300–$400).",
          "Ad spend: $0. Earn honest first reviews at fair prices — never trade discounts for reviews (FTC rule, and Etsy and Google both prohibit it).",
        ],
      },
      {
        type: "points",
        heading: "Days 31–60 · outreach and a first paid test (~$400–$700)",
        items: [
          "Visit 20–30 clinics, in-home vets and crematories. Aim for 3–5 actively handing out cards by day 60.",
          "Start $200/month Google Search: clay-print and collar ad groups, brand campaign, national exact match.",
          "Etsy Ads at $1–$3/day on your three best listings — only after 5+ reviews.",
          "Pinterest 3–5 pins a week, Instagram 3 posts a week.",
          "Apply to Amazon Handmade if you have 3–5 standardised SKUs.",
        ],
      },
      {
        type: "points",
        heading: "Days 61–90 · scale what works (~$600–$900)",
        items: [
          "Raise Google Ads to $500/month only if conversion is 2%+ and average order is $75+. Add Standard Shopping.",
          "Build the ornament ad group for October and publish holiday ship-by dates by early October.",
          "Move engaged clinics to Faire Direct, with the structure an attorney has reviewed.",
          "Lunch-and-learns at 2–3 clinics; contact Chicago-area pet loss support groups.",
          "Review cost per order by ad group, Etsy conversion, and clinic-card order rate. Cut the losers.",
        ],
      },
      {
        type: "points",
        heading: "Money commonly wasted at this size",
        items: [
          "Performance Max or Demand Gen on a new account with no conversion data.",
          "Broad match without negatives — you will pay for DIY and cremation searches.",
          "Etsy Ads or Offsite Ads before you have reviews.",
          "Purchased laser design bundles — takedown risk, and they make you look like a drop-shipper.",
          "Paid directories, Yelp ads and local SEO packages.",
          "National vet conference booths in year one. Thousands, versus near-zero for local visits.",
          "Printed mailers to clinics. Managers bin them; hand-delivered samples work.",
          "Paying clinics per referral — it would undo your strongest position.",
          "Over-building the site before launch. Ten products with a great proof flow beats sixty SKUs.",
        ],
      },
    ],
  },
];

export const PLAYBOOK_SOURCES: { label: string; url: string }[] = [
  { label: "Etsy Creativity Standards", url: "https://www.etsy.com/legal/creativity/" },
  {
    label: "AVMA Principles of Veterinary Medical Ethics",
    url: "https://www.avma.org/resources-tools/avma-policies/principles-veterinary-medical-ethics-avma",
  },
  {
    label: "Illinois Veterinary Practice Act, 225 ILCS 115/25",
    url: "https://law.onecle.com/illinois/225ilcs115/25.html",
  },
  {
    label: "Pennsylvania 49 Pa. Code §31.21 (names cremation and memorial vendors)",
    url: "https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/049/chapter31/subchapAtoc.html&d=reduce",
  },
  {
    label: "Google restricted targeting — personalized advertising",
    url: "https://support.google.com/adspolicy/answer/16701149?hl=en",
  },
];

/** 90-day checklist, persisted locally so it survives a reload. */
export const LAUNCH_TASKS: { phase: string; items: string[] }[] = [
  {
    phase: "Days 1–30",
    items: [
      "Form the Illinois LLC",
      "Get an EIN",
      "File REG-1 for sales tax",
      "Open a business bank account",
      "Buy the domain and set up email on it",
      "Install GA4, Tag Manager, Ads conversion tag, Meta Pixel",
      "Set up Merchant Center free listings",
      "Open the Etsy shop and opt out of Offsite Ads",
      "Publish the family guide and print 250 copies",
      "Build 10 clinic sample kits",
    ],
  },
  {
    phase: "Days 31–60",
    items: [
      "Build the list of 40–60 clinics, in-home vets and crematories",
      "Visit 20–30 of them in person",
      "Start the $200/month Google Search campaign",
      "Add the negative keyword list",
      "Start Pinterest and Instagram posting",
      "Apply to Amazon Handmade",
    ],
  },
  {
    phase: "Days 61–90",
    items: [
      "Have an attorney review the clinic-edition wholesale terms",
      "Raise ads to $500/month only if conversion is 2%+",
      "Add Standard Shopping",
      "Build the ornament ad group and publish holiday ship-by dates",
      "Move engaged clinics onto Faire Direct",
      "Run 2–3 lunch-and-learns",
      "Review cost per order and cut the losers",
    ],
  },
];
