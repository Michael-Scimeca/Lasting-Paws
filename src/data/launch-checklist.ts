/**
 * What is left before this site can take a real customer's money and files.
 *
 * Built from the gap audit plus what is actually in the codebase. Each item
 * says what it is, why it matters here, and the concrete next move. Status is
 * the state of the CODE — "done" means built and tested, not that you have
 * signed up for anything.
 */

export type ChecklistStatus = "done" | "partial" | "todo";

export interface ChecklistItem {
  id: string;
  group: string;
  title: string;
  status: ChecklistStatus;
  /** Why this one matters for a pet memorial business specifically. */
  why: string;
  /** The concrete next move. */
  next: string;
  /** Blocks taking real orders. */
  blocker?: boolean;
  /** Roughly what it costs, when money is involved. */
  cost?: string;
  /** Somewhere to go to actually do it. */
  link?: string;
  linkLabel?: string;
}

export const CHECKLIST: ChecklistItem[] = [
  // ------------------------------------------------------------------ auth
  {
    id: "admin-login",
    group: "Signing in",
    title: "Admin password gate",
    status: "done",
    why: "Before this, anyone with the URL had every customer name, address and photo.",
    next: "Change the starter passphrase in .admin/INITIAL-PASSWORD.txt to one of your own.",
  },
  {
    id: "admin-mfa",
    group: "Signing in",
    title: "Second factor on the admin",
    status: "todo",
    why: "A password alone is phishable. With one operator there is nobody to notice a hijacked session.",
    next: "Needs a real auth provider. Worth doing when you move off localhost, not before.",
  },
  {
    id: "customer-accounts",
    group: "Signing in",
    title: "Real customer accounts",
    status: "todo",
    why: "There is no sign-in on the live site. Customers open an order with the private link they get when they place it, and /account lists the orders placed on that device.",
    next: "Optional. If you want accounts, add a sign-in service and make src/lib/account/store.ts return only the orders that belong to the signed-in person.",
  },
  {
    id: "account-orders",
    group: "Signing in",
    title: "Customers can follow their own order",
    status: "done",
    why: "Each order has a private page with its progress, its proof, an Approve button and a way to ask for a change.",
    next: "Until customer emails are switched on, copy the customer's link from the order in the admin and send it with the proof.",
  },

  // ----------------------------------------------------------------- email
  {
    id: "email-sending",
    group: "Sending email",
    title: "Turn on sending",
    status: "partial",
    why: "The order route can send through Resend, but only when the keys are set. Right now an order saves to disk and nobody is told.",
    next: "Create a Resend account, verify your domain, put RESEND_API_KEY and ORDER_NOTIFY_EMAIL in .env.local.",
    blocker: true,
    cost: "Free up to 3,000/month, then ~$20/mo",
  },
  {
    id: "email-auth",
    group: "Sending email",
    title: "SPF, DKIM and DMARC on your domain",
    status: "todo",
    why: "Without these your proof and shipping mail lands in spam. A grieving customer who misses a proof email thinks you vanished.",
    next: "Add the DNS records your sending provider gives you, then check with a DMARC validator.",
    blocker: true,
  },
  {
    id: "email-templates",
    group: "Sending email",
    title: "The other fourteen emails",
    status: "partial",
    why: "Four of eighteen exist. The delay option notice is legally required by the FTC Mail Order Rule — without it, a slipped date means a full refund.",
    next: "Write the delay notice first, then deposit receipt, proof ready, proof approved, ready for pickup, shipped.",
    blocker: true,
  },
  {
    id: "email-suppression",
    group: "Sending email",
    title: "Unsubscribe list for commercial mail",
    status: "todo",
    why: "Review requests and abandoned-cart mail need an opt-out and your postal address. Up to $53,088 per email.",
    next: "Add a suppression list and wire it to anything classified commercial in the Emails tab.",
  },

  // ---------------------------------------------------------------- domain
  {
    id: "domain",
    group: "Domain and hosting",
    title: "Buy getlastingpaws.com",
    status: "partial",
    why: "Chosen and wired up, but not registered. The site runs on the placeholder lastingpaws.example, so every link, email, search entry and the QR code on the referral card point nowhere until this is bought. The exact-match lastingpaws.com is premium-priced; this one is standard.",
    next: "Register it, then run: node scripts/set-domain.mjs getlastingpaws.com — that changes the few places that name it and prints the .env.local lines to add. Then print the referral card again: node scripts/make-referral-card.mjs",
    blocker: true,
    cost: "~$12–20/year",
    link: "https://www.godaddy.com/domainsearch/find?domainToCheck=getlastingpaws.com&key=gd_mcp_server&itc=gd_mcp_server",
    linkLabel: "Register at GoDaddy",
  },
  {
    id: "hosting",
    group: "Domain and hosting",
    title: "Put it somewhere other than your laptop",
    status: "todo",
    why: "The site only exists on localhost:4000. Nobody else can reach it.",
    next: "Railway, with one disk (volume) mounted at /data and DATA_DIR=/data. The steps are in the README. Don't use Vercel or Netlify: they keep no files, so every order would be lost.",
    blocker: true,
    cost: "About $5–10/month",
  },
  {
    id: "https",
    group: "Domain and hosting",
    title: "HTTPS and the security headers going live",
    status: "partial",
    why: "The headers are written but need a server restart, and HSTS only does anything over HTTPS.",
    next: "Restart the dev server to confirm them locally; any modern host gives you HTTPS automatically.",
  },
  {
    id: "csp",
    group: "Domain and hosting",
    title: "Switch CSP from report-only to blocking",
    status: "partial",
    why: "A blocking policy that is wrong breaks checkout silently, so it ships in report-only.",
    next: "Watch violation reports for a week after launch, then rename the header to Content-Security-Policy.",
  },
  {
    id: "next-upgrade",
    group: "Domain and hosting",
    title: "Plan the Next.js 16 upgrade",
    status: "todo",
    why: "npm audit flags a high-severity postcss issue reachable through Next. It is build-time, so low risk for you, but it does not fix itself.",
    next: "Upgrade deliberately on a branch and test checkout, not with audit fix --force on a working site.",
  },

  // --------------------------------------------------------------- storage
  {
    id: "object-storage",
    group: "Storage and backups",
    title: "Keep customer files on a disk that survives updates",
    status: "partial",
    why: "Paw prints and photos sit in .orders/ on whatever machine runs the app. On most hosts that disk is wiped on every deploy.",
    next: "On the host, attach a disk and set DATA_DIR to it. Then place a test order, redeploy, and check it is still there.",
    blocker: true,
    cost: "Included with Railway, by size",
  },
  {
    id: "backups",
    group: "Storage and backups",
    title: "Automated off-site backups",
    status: "partial",
    why: "A customer's paw print may be the only copy in existence. There is no undo, and an attacker who gets in can delete backups stored in the same account.",
    next: "Turn on the host's daily disk backups. Also press “Download full backup” in Site Tools every week and keep the file somewhere else, because the host's copies are deleted with the disk.",
    blocker: true,
  },
  {
    id: "restore-test",
    group: "Storage and backups",
    title: "Actually restore a backup once",
    status: "todo",
    why: "A backup nobody has restored is a guess, not a backup.",
    next: "Every few months, restore into a scratch folder and open a file.",
  },
  {
    id: "file-purge",
    group: "Storage and backups",
    title: "Run the file purge",
    status: "partial",
    why: "Retention is calculated and the overdue list is on screen, but nothing deletes automatically. Fewer old files means a smaller breach.",
    next: "Review the purge list in Site Tools, then add a scheduled job once hosting exists.",
  },

  // -------------------------------------------------------------- payments
  {
    id: "payments",
    group: "Taking money",
    title: "Turn on card payment",
    status: "partial",
    why: "Paying by card on Stripe's own page is built, but off until your Stripe keys are added. Until then you email a payment link for each order.",
    next: "Open a Stripe account, put STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on the host, and place an order with Stripe's test card before using the live keys.",
    blocker: true,
    cost: "Stripe ~2.9% + 30¢",
  },
  {
    id: "payment-ledger",
    group: "Taking money",
    title: "Deposit and balance reconciliation",
    status: "partial",
    why: "Payment states exist, but there is no ledger tying a deposit and balance to an external reference. Payments arriving outside the site only come together in your head.",
    next: "Add a per-order payment ledger with method and reference, and block Completed while a balance is due.",
  },
  {
    id: "disputes",
    group: "Taking money",
    title: "Chargeback evidence pack",
    status: "todo",
    why: "Cardholders get ~120 days, and the clock can run from delivery. You get 7–21 to respond. Custom deposits stretch that across months.",
    next: "A one-click bundle: terms version accepted, proof approval, comms log, delivery confirmation.",
  },

  // -------------------------------------------------------------- shopping
  {
    id: "product-feeds",
    group: "Being found",
    title: "Give Google and ChatGPT the product list",
    status: "partial",
    why: "Shopping assistants mostly read product lists, not pages. Both lists are built and update themselves, but answer nothing until the real domain is set.",
    next: "Once the site is live, add /feeds/google.xml in Google Merchant Center as a scheduled fetch, and apply to ChatGPT's merchant program with /feeds/chatgpt.jsonl.",
    cost: "Free",
  },
  {
    id: "real-photos",
    group: "Being found",
    title: "Photos of pieces you have actually made",
    status: "todo",
    why: "Eight of the 41 product pictures are marked inside the file as made with AI. Google can refuse a listing whose picture isn't the real product.",
    next: "Photograph each finished piece on a plain background, at least 1,000 pixels wide. Start with the eight in public/images/products.",
  },

  // ----------------------------------------------------------- placeholders
  {
    id: "contact-details",
    group: "Real details to fill in",
    title: "Email, legal name, mailing address",
    status: "todo",
    why: "The email is still hello@lastingpaws.example, and the policies have yellow gaps for the legal name and the mailing address.",
    next: "Decide the legal business name, get a real address you are willing to publish, replace throughout.",
    blocker: true,
  },
  {
    id: "phone",
    group: "Real details to fill in",
    title: "Phone number, or confirm you want none",
    status: "partial",
    why: "No number is shown anywhere until there is a real one. The referral card and the footer have a place ready for it.",
    next: "Get a business line and set NEXT_PUBLIC_CONTACT_PHONE, or mark this done if you want none.",
  },
  {
    id: "shipping-details",
    group: "Real details to fill in",
    title: "Carriers, shipping cost, retention period",
    status: "todo",
    why: "The policies promise specifics that are still blank. Vague terms are what disputes are built on.",
    next: "Pick carriers, set real shipping prices, state the data-retention period you are committing to.",
  },
  {
    id: "terms-stale",
    group: "Real details to fill in",
    title: "Terms §11 is out of date",
    status: "todo",
    why: 'It still says "There are no customer logins on this site at the moment" — untrue since the account menu landed.',
    next: "Rewrite that clause and bump TERMS_VERSION in src/lib/terms.ts.",
  },

  // ------------------------------------------------------------- operations
  {
    id: "capacity",
    group: "Running it",
    title: "Capacity control",
    status: "todo",
    why: "Nothing stops checkout taking more orders than 4–8 pieces a day can absorb. Over-promise in December and you are straight into delay-notice territory.",
    next: "A capacity calendar with per-product slot weights, feeding the earliest available date into checkout.",
  },
  {
    id: "proofs",
    group: "Running it",
    title: "Proof versions and approval record",
    status: "todo",
    why: '"That is not what I approved" is the main dispute risk for personalised work. You need to know exactly which file was approved, by whom, when.',
    next: "Numbered proof versions, a no-login approval link, and a frozen record of what was approved.",
  },
  {
    id: "clinic-tracking",
    group: "Running it",
    title: "Clinic referral tracking",
    status: "todo",
    why: "Clinics are your main channel and you cannot yet tell which ones send business. Card holders run empty and nobody tells you.",
    next: "Make clinic a linked record not free text, add referral codes, and track cards dropped off per clinic.",
  },
  {
    id: "monitoring",
    group: "Running it",
    title: "Uptime and error alerts",
    status: "todo",
    why: "As one person you will not notice checkout broke until a customer tells you, possibly days later and close to a memorial date.",
    next: "A free uptime check on the storefront plus Sentry for errors.",
    cost: "Free tiers fine",
  },
];

export const CHECKLIST_GROUPS = [
  "Signing in",
  "Sending email",
  "Domain and hosting",
  "Storage and backups",
  "Taking money",
  "Being found",
  "Real details to fill in",
  "Running it",
];
