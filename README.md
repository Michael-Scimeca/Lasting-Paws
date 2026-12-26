# Lasting Paws

Pet memorial keepsakes, made with a laser and sold through veterinary clinic referrals. Schaumburg, IL.
The site is a Next.js app: the shop, the keepsake builder, the order form, and a private workshop admin.

**"Lasting Paws" is a placeholder name**, and `lastingpaws.example` is a placeholder domain.

## Run it

```
npm install
cp .env.local.example .env.local
node scripts/set-admin-password.mjs "your passphrase"   # prints the two admin lines for .env.local
npm run dev                                             # http://localhost:4000
```

`npm run build` checks the symbols and the cut-file readers, then builds. `npm start` serves the build.
Don't run two servers from the same folder: they share `.next/`.

## Where things are

| Path | What it is |
|---|---|
| `src/app/` | Pages and API routes. `/admin` is the workshop, closed until a password is set |
| `src/components/` | The builder, the previews and the admin panels |
| `src/data/` | Products, prices, animals, fonts, symbols |
| `src/lib/` | Orders, prices, policies, cut files, laser code |
| `content/business/` | Business plan, supplier sheet, referral card. Shown only inside `/admin/business` |
| `scripts/` | Admin password, domain, referral card, symbol checks |

Orders, admin settings and stock counts are files in `.orders/`, `.admin/` and `.inventory/`.
They hold customer data, are not in git, and need their own backup: `/admin`, Site Tools,
"Download full backup". `DATA_DIR` moves them to another folder. Hosting must keep files on
disk between restarts, so a purely serverless host won't keep orders.

## Before going live

1. Buy the domain, then `node scripts/set-domain.mjs yourdomain.com`.
2. Print the referral card again with `node scripts/make-referral-card.mjs`, or
   `--clinic CODE` for one clinic. The QR code points at the domain, so old cards won't work.
3. Fill in `.env.local`: order emails, phone, business name and address.
4. Read the policies and fill in the parts marked in yellow.
5. Work through the launch checklist in `/admin`.

## Hosting on Railway

`railway.json` holds the build and start commands. In Railway:

1. Make a service from this repository.
2. Add a volume to it, mounted at `/data`, and set `DATA_DIR=/data`. **Without this, every
   new version deletes the orders.**
3. Copy the variables from `.env.local`.
4. Turn on the volume's daily backups. They are deleted along with the volume, so also
   download the full backup from `/admin` every week and keep it somewhere else.
5. Add the domain. Then place a test order, redeploy, and check that the order is still there.

## Card payment

Off until both Stripe values in `.env.local.example` are set. The workshop then emails a
payment link by hand, as before.

With them set, an order from the bag is paid in full on Stripe's page when it is placed, and
the admin's deposit setting is not used. An order is marked paid only by Stripe's signed
message to `/api/stripe/webhook`. Refunds are made in Stripe. The `/order` form asks for no
address, so it still ends with an emailed link. Use Stripe's test keys first.

## Product feeds

| Address | For |
|---|---|
| `/feeds/google.xml` | Google Merchant Center, as a scheduled fetch |
| `/feeds/chatgpt.jsonl` | ChatGPT's merchant program |

Both list every size and finish with its price, and answer 404 until the real domain is set.
They and the labels on the product pages come from `src/lib/listings.ts`. After changing a
`.webp` product picture run `node scripts/make-feed-images.mjs`.

## Laser files

Every cut file is built from the order by one place, `src/lib/cutJob.ts`, so the
preview, the SVG, the LightBurn file and the G-code agree. The machine is a Longer Ray5 10W.
Colours are layers: black engraves, blue scores, red cuts.
