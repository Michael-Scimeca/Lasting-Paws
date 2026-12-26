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
They hold customer data, are not in git, and need their own backup. Hosting must keep
files on disk between restarts, so a purely serverless host won't keep orders.

## Before going live

1. Buy the domain, then `node scripts/set-domain.mjs yourdomain.com`.
2. Print the referral card again with `node scripts/make-referral-card.mjs`, or
   `--clinic CODE` for one clinic. The QR code points at the domain, so old cards won't work.
3. Fill in `.env.local`: order emails, phone, business name and address.
4. Read the policies and fill in the parts marked in yellow.
5. Work through the launch checklist in `/admin`.

The site takes no payment. The workshop emails a payment link after an order comes in.

## Laser files

Every cut file is built from the order by one place, `src/lib/cutJob.ts`, so the
preview, the SVG, the LightBurn file and the G-code agree. The machine is a Longer Ray5 10W.
Colours are layers: black engraves, blue scores, red cuts.
