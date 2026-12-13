# Lasting Paws

Pet memorial keepsakes, sold through veterinary clinic referrals. Palatine, IL.
Plain HTML — no build step, no dependencies, no npm. Open `index.html` in a browser and it runs.

**"Lasting Paws" is a placeholder name.** See `launch.html` before buying a domain.

---

## What's here

```
index.html              The customer site — products, how it works, order form
clinics.html            For veterinary teams. Doubles as the leave-behind sheet
404.html                Not-found page
product-identity.html   INTERNAL — design system, colours, type, spacing, voice rules
launch.html             INTERNAL — domain, hosting, Google setup checklist
business/
  plan.html             INTERNAL — market research, margin calculator, the sequence
  referral-card-print.html   INTERNAL — print sheets for the referral card
referral-card.pdf       Print-ready card: 2 × 4×6 cards + 10 business cards
card-preview.png        Card image used on clinics.html
og-image.png            1200×630 social share image
favicon.svg             Site icon
apple-touch-icon.png    iOS home-screen icon
sitemap.xml             For Google Search Console
robots.txt              Blocks the internal pages
build-seo.py            Regenerates SEO head tags + JSON-LD (see below)
```

The pages with INTERNAL above are written for you, not for customers. They're
`noindex` and blocked in `robots.txt`, but they're still public URLs if someone
guesses them — keep nothing confidential in them.

## Before going live

Find-and-replace across every file:

| Placeholder | Replace with |
|---|---|
| `lastingpaws.example` | your real domain |
| `hello@lastingpaws.example` | your real inbox |
| `(000) 000-0000` | a number you'll answer |
| `60067` | your actual ZIP (in the LocalBusiness schema) |
| `Lasting Paws` | whatever name you land on |

`.example` is a reserved TLD that can never be a real website, so nothing here
can accidentally point at someone else's business.

Then work through `launch.html`. The single highest-value item on it is the
Google Business Profile — set up as a **service-area business with the street
address hidden**, since you work from home.

## Hosting

Drag this folder onto Netlify or Cloudflare Pages. There's no build command and
no publish directory to configure. If you'd rather the internal docs weren't
public at all, delete `business/`, `plan.html`, `launch.html` and
`product-identity.html` from the deployed copy — they aren't linked from the site.

## build-seo.py

Injects the SEO head block and the JSON-LD structured data into `index.html` and
`clinics.html`. The FAQ schema is **generated from the real FAQ markup**, so the
two can't drift apart.

It is not idempotent — it inserts, it doesn't replace. Run it once on clean
files. If you edit the FAQ later and want the schema regenerated, strip the old
`<script type="application/ld+json">` blocks and the injected `<meta>`/`<link>`
tags from the `<head>` first, then re-run:

```
python3 build-seo.py
```

If you change a product price on the page, change it in `build-seo.py` too.
Google cross-checks the markup against the visible price, and a mismatch is a
manual-action risk.

## Known state

- Every product image is a **CSS gradient standing in for wood**. Replace all of
  them with photographs of real finished pieces before sending traffic here.
- The order and clinic forms open the visitor's email app with the details
  filled in. No backend, no database, no payment processing.
- No analytics, no cookies, no third-party requests of any kind.
- No review or rating markup, because there are no reviews yet.
