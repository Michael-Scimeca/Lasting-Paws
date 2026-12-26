import { transitText } from "@/lib/leadTime";
import { calculateDeposit } from "@/lib/deposit";
import { DEFAULT_PUBLIC_SETTINGS, depositRate, type PublicSettings } from "@/lib/publicSettings";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";
import { storeFacts } from "@/lib/storeFacts";

export type EmailTemplateId =
  | "confirm-email"
  | "welcome-signup"
  | "order-confirmation"
  | "deposit-receipt"
  | "files-needed"
  | "files-received"
  | "proof-ready"
  | "proof-reminder"
  | "proof-approved"
  | "in-production"
  | "delay-notice"
  | "balance-due"
  | "ready-pickup"
  | "shipped"
  | "delivery-confirmation"
  | "cancellation-refund"
  | "review-request"
  | "abandoned-cart";

export interface EmailPalette {
  bg: string;
  surface: string;
  line: string;
  cream: string;
  soft: string;
  gold: string;
  sage: string;
  inkOnGold: string;
}

export interface RenderedEmail {
  id: EmailTemplateId;
  name: string;
  trigger: string;
  from: string;
  to: string;
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

export const DEFAULT_EMAIL_PALETTE: EmailPalette = {
  bg: "#1F2321",
  surface: "#282D2A",
  line: "#343935",
  cream: "#EDE4D6",
  soft: "#B9B0A2",
  gold: "#B8924A",
  sage: "#8FA38E",
  inkOnGold: "#1F2321",
};

const FROM_ADDR = `Lasting Paws <${CONTACT_EMAIL}>`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function assetUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, "")}${path}`;
}

function renderStageBar(activeStep: number, p: EmailPalette): string {
  const steps = ["Received", "Free Proof", "Engraving", "Delivered"];
  const cells = steps
    .map((label, i) => {
      const num = i + 1;
      const done = num < activeStep;
      const current = num === activeStep;
      const barColor = done
        ? p.sage
        : current
        ? p.gold
        : p.line;
      const textColor = done
        ? p.sage
        : current
        ? p.gold
        : p.soft;
      return `
        <td width="25%" style="padding:0 3px;">
          <div style="height:4px;background-color:${barColor};margin-bottom:7px;"></div>
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${textColor};">
            0${num} ${escapeHtml(label)}
          </div>
        </td>`;
    })
    .join("");

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;">
      <tr>${cells}</tr>
    </table>`;
}

function wrapEmailLayout(opts: {
  preheader: string;
  kicker: string;
  headingCream: string;
  headingGold: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryCta?: { label: string; url: string };
  footnote?: string;
  commercial?: boolean;
  palette?: EmailPalette;
  assetBase?: string;
}): string {
  const p = opts.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = opts.assetBase ?? "";
  const emblemSrc = assetUrl(base, "/images/lasting-paws-mark.svg");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="dark" />
  <title>${escapeHtml(opts.headingCream)} ${escapeHtml(opts.headingGold)} — Lasting Paws</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background-color:${p.bg};color:${p.cream};font-family:'Open Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    ${escapeHtml(opts.preheader)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};width:100%;">
    <tr>
      <td align="center" style="padding:32px 14px 44px;">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:${p.surface};border-top:4px solid ${p.gold};border-left:1px solid ${p.line};border-right:1px solid ${p.line};border-bottom:1px solid ${p.line};">
          <!-- Brand Header -->
          <tr>
            <td style="padding:22px 30px;background-color:${p.bg};border-bottom:1px solid ${p.line};">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td valign="middle" width="48" style="padding-right:12px;">
                    <img src="${escapeHtml(emblemSrc)}" width="40" height="50" alt="Lasting Paws" style="display:block;width:40px;height:50px;" />
                  </td>
                  <td valign="middle">
                    <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:23px;font-weight:900;letter-spacing:0.03em;text-transform:uppercase;line-height:0.86;color:${p.cream};">
                      LASTING<br /><span style="color:${p.gold};">PAWS</span>
                    </div>
                    <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${p.soft};margin-top:5px;">
                      Hand-Engraved Keepsakes &middot; Schaumburg, IL
                    </div>
                  </td>
                  <td align="right" valign="middle" style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:12px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${p.gold};white-space:nowrap;">
                    ${escapeHtml(opts.kicker)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px 30px 30px;">
              <h1 style="margin:0 0 18px;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:38px;line-height:0.96;font-weight:900;letter-spacing:0.02em;text-transform:uppercase;color:${p.cream};">
                ${escapeHtml(opts.headingCream)} <span style="color:${p.gold};">${escapeHtml(opts.headingGold)}</span>
              </h1>

              ${opts.bodyHtml}

              <!-- CTA Row -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:26px;">
                <tr>
                  <td style="background-color:${p.gold};">
                    <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;padding:14px 28px;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:16px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:${p.inkOnGold};text-decoration:none;">
                      ${escapeHtml(opts.ctaLabel)}
                    </a>
                  </td>
                  ${
                    opts.secondaryCta
                      ? `<td width="12"></td>
                         <td style="border:1.5px solid ${p.gold};background-color:transparent;">
                           <a href="${escapeHtml(opts.secondaryCta.url)}" style="display:inline-block;padding:12.5px 22px;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:16px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${p.gold};text-decoration:none;">
                             ${escapeHtml(opts.secondaryCta.label)}
                           </a>
                         </td>`
                      : ""
                  }
                </tr>
              </table>

              ${
                opts.footnote
                  ? `<p style="margin:22px 0 0;font-size:13px;line-height:1.65;color:${p.soft};">${opts.footnote}</p>`
                  : ""
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:22px 30px;background-color:${p.bg};border-top:1px solid ${p.line};">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="font-size:12px;line-height:1.7;color:${p.soft};">
                    <strong style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:14px;letter-spacing:0.06em;text-transform:uppercase;color:${p.cream};">Lasting <span style="color:${p.gold};">Paws</span></strong> &nbsp;&middot;&nbsp; Laser engraving by hand in Schaumburg, Illinois — in any language or alphabet.<br />
                    Reply directly to this email anytime to reach the person making your keepsake.<br />
                    <span style="display:inline-block;margin-top:6px;">
                      <a href="${SITE_URL}/faq" style="color:${p.gold};text-decoration:none;font-weight:700;">FAQ</a>
                      &nbsp;&nbsp;/&nbsp;&nbsp;
                      <a href="${SITE_URL}/shipping" style="color:${p.gold};text-decoration:none;font-weight:700;">Shipping &amp; Production</a>
                      &nbsp;&nbsp;/&nbsp;&nbsp;
                      <a href="${SITE_URL}/refunds" style="color:${p.gold};text-decoration:none;font-weight:700;">Refunds &amp; Remakes</a>
                      &nbsp;&nbsp;/&nbsp;&nbsp;
                      <a href="${SITE_URL}/privacy" style="color:${p.gold};text-decoration:none;font-weight:700;">Privacy</a>
                    </span>
                    ${
                      opts.commercial
                        ? `<div style="margin-top:12px;padding-top:10px;border-top:1px solid ${p.line};font-size:11px;color:${p.soft};">
                             Lasting Paws Workshop &middot; 1240 E Higgins Rd, Schaumburg, IL 60173 &middot;
                             <a href="${SITE_URL}/account?unsubscribe=1" style="color:${p.gold};text-decoration:underline;font-weight:700;">Unsubscribe from non-order emails</a>
                           </div>`
                        : ""
                    }
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/* 1. CONFIRM EMAIL / VERIFICATION CODE */
export function buildConfirmEmail(params?: {
  customerName?: string;
  email?: string;
  code?: string;
  confirmUrl?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const code = params?.code ?? "482910";
  const spacedCode = code.replace(/\s+/g, "").slice(0, 6);
  const formattedCode = `${spacedCode.slice(0, 3)} ${spacedCode.slice(3, 6)}`;
  const confirmUrl = params?.confirmUrl ?? `${SITE_URL}/account`;

  const digitCells = spacedCode
    .split("")
    .map(
      (d) => `
        <td align="center" style="padding:0 4px;">
          <div style="width:46px;height:56px;line-height:56px;background-color:${p.surface};border:1px solid ${p.line};border-top:3px solid ${p.gold};font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:32px;font-weight:900;color:${p.cream};text-align:center;">
            ${escapeHtml(d)}
          </div>
        </td>`,
    )
    .join("");

  const bodyHtml = `
    <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, enter the six-digit verification code below to confirm your email and sign in to your Lasting Paws profile. No password required.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 20px;">
      <tr>
        <td align="center" style="padding:24px 16px;">
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:12px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${p.gold};margin-bottom:14px;">
            Your 6-digit verification code
          </div>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0">
            <tr>${digitCells}</tr>
          </table>
          <div style="font-size:12px;color:${p.soft};margin-top:14px;">
            Valid for <strong style="color:${p.cream};">15 minutes</strong> &middot; Sent to ${escapeHtml(email)}
          </div>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border-left:3px solid ${p.sage};">
      <tr>
        <td style="padding:14px 18px;font-size:13px;line-height:1.55;color:${p.soft};">
          <strong style="color:${p.sage};text-transform:uppercase;letter-spacing:0.06em;font-size:11px;">One-click option:</strong> You can also click the gold button below on the same browser to confirm your email right away.
        </td>
      </tr>
    </table>
  `;

  return {
    id: "confirm-email",
    name: "Confirm Email",
    trigger: "Sent immediately when a customer verifies their email or signs in",
    from: FROM_ADDR,
    to: email,
    subject: `Your Lasting Paws verification code: ${formattedCode}`,
    preheader: `Enter ${formattedCode} within 15 minutes to confirm your email and sign in.`,
    html: wrapEmailLayout({
      preheader: `Enter ${formattedCode} within 15 minutes to confirm your email and sign in.`,
      kicker: "Email verification",
      headingCream: "Confirm your",
      headingGold: "email address",
      bodyHtml,
      ctaLabel: "Confirm email & sign in",
      ctaUrl: confirmUrl,
      footnote:
        "If you didn&rsquo;t request this code, you can safely ignore this message — nothing on your account was changed.",
      palette: p,
      assetBase: params?.assetBase,
    }),
    text: [
      `LASTING PAWS — Confirm your email address`,
      ``,
      `Hi ${name},`,
      ``,
      `Your six-digit verification code is: ${formattedCode}`,
      `This code expires in 15 minutes.`,
      ``,
      `Or confirm directly here: ${confirmUrl}`,
      ``,
      `If you didn't request this email, you can safely ignore it.`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 2. WELCOME / SIGN-UP EMAIL */
export function buildWelcomeSignupEmail(params?: {
  customerName?: string;
  email?: string;
  settings?: PublicSettings;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const facts = storeFacts(params?.settings ?? DEFAULT_PUBLIC_SETTINGS);
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";

  const bodyHtml = `
    <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, your Lasting Paws account is confirmed. There is never any rush here — whenever you&rsquo;re ready, we&rsquo;re here to help turn the clay paw print, lock of fur, collar, or favorite photo you brought home into something worth keeping.
    </p>

    <!-- 2-Up Workshop Showcase -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;">
      <tr>
        <td width="50%" style="padding-right:6px;" valign="top">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};">
            <tr>
              <td>
                <img src="${escapeHtml(assetUrl(base, "/images/keepsake-case.webp"))}" width="260" alt="The Keepsake Case" style="display:block;width:100%;height:145px;object-fit:cover;" />
              </td>
            </tr>
            <tr>
              <td style="padding:12px 14px;">
                <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:16px;font-weight:900;text-transform:uppercase;letter-spacing:0.03em;color:${p.cream};">The Keepsake Case</div>
                <div style="font-size:12px;color:${p.gold};font-weight:700;margin-top:2px;">From $85 &middot; Walnut or maple</div>
              </td>
            </tr>
          </table>
        </td>
        <td width="50%" style="padding-left:6px;" valign="top">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};">
            <tr>
              <td>
                <img src="${escapeHtml(assetUrl(base, "/images/hero-plaque.webp"))}" width="260" alt="Natural Slate Plaque" style="display:block;width:100%;height:145px;object-fit:cover;" />
              </td>
            </tr>
            <tr>
              <td style="padding:12px 14px;">
                <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:16px;font-weight:900;text-transform:uppercase;letter-spacing:0.03em;color:${p.cream};">Slate Portrait Plaque</div>
                <div style="font-size:12px;color:${p.gold};font-weight:700;margin-top:2px;">From $45 &middot; Hand-chipped edge</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- 3 Workshop Promises -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border-left:3px solid ${p.gold};">
      <tr>
        <td style="padding:16px 20px;border-bottom:1px solid ${p.line};">
          <strong style="display:block;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;letter-spacing:0.05em;text-transform:uppercase;color:${p.gold};margin-bottom:3px;">01 &middot; A free proof before we cut</strong>
          <span style="font-size:13.5px;line-height:1.55;color:${p.soft};">${escapeHtml(facts.depositShort)}</span>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 20px;border-bottom:1px solid ${p.line};">
          <strong style="display:block;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;letter-spacing:0.05em;text-transform:uppercase;color:${p.gold};margin-bottom:3px;">02 &middot; Engraved in any language or alphabet</strong>
          <span style="font-size:13.5px;line-height:1.55;color:${p.soft};">Spanish, Polish, Chinese, Japanese, Korean, Arabic, Hebrew, Cyrillic, Greek, or accents — laser-engraved directly into wood, slate, leather, or metal at no extra charge.</span>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 20px;">
          <strong style="display:block;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;letter-spacing:0.05em;text-transform:uppercase;color:${p.gold};margin-bottom:3px;">03 &middot; Proofs &amp; orders in one quiet place</strong>
          <span style="font-size:13.5px;line-height:1.55;color:${p.soft};">Save your shipping details, pick a cute pet avatar, and review proofs anytime from your profile.</span>
        </td>
      </tr>
    </table>
  `;

  return {
    id: "welcome-signup",
    name: "Sign-Up Welcome",
    trigger: "Sent once right after a new customer confirms their account",
    from: FROM_ADDR,
    to: email,
    subject: "Welcome to Lasting Paws — we’re here whenever you’re ready",
    preheader: "Your profile is ready for free scaled proofs, order tracking, and keepsake care.",
    html: wrapEmailLayout({
      preheader: "Your profile is ready for free scaled proofs, order tracking, and keepsake care.",
      kicker: "Account confirmed",
      headingCream: "Welcome to",
      headingGold: "Lasting Paws",
      bodyHtml,
      ctaLabel: "Start your keepsake",
      ctaUrl: `${SITE_URL}/order`,
      secondaryCta: { label: "View your profile", url: `${SITE_URL}/account` },
      footnote:
        "No password to remember — whenever you return, we&rsquo;ll email you a quick six-digit code or sign you in with Google, Apple, or Facebook.",
      commercial: true,
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Welcome`,
      ``,
      `Hi ${name},`,
      ``,
      `Your Lasting Paws account is all set. Whenever you're ready, we're here to help turn the paw print, fur, collar, or favorite photo you brought home into something that lasts.`,
      ``,
      `What to expect:`,
      `- A free scaled proof before anything is cut. ${facts.depositShort}`,
      `- Engraved in any language or alphabet at no extra charge.`,
      `- Track proofs and orders anytime in your profile: ${SITE_URL}/account`,
      ``,
      `Start your keepsake: ${SITE_URL}/order`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 3. ORDER CONFIRMATION EMAIL */
export function buildOrderConfirmationEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  dates?: string;
  inscription?: string;
  itemTitle?: string;
  basePrice?: number;
  addons?: { label: string; price: number; image?: string }[];
  settings?: PublicSettings;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const facts = storeFacts(params?.settings ?? DEFAULT_PUBLIC_SETTINGS);
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const dates = params?.dates ?? "2011 — 2026";
  const inscription = params?.inscription ?? "Good boy. Always.";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case — 8×10″";
  const basePrice = params?.basePrice ?? 85;
  const addons = params?.addons ?? [
    {
      label: "Solid walnut frame upgrade",
      price: 18,
      image: "/images/addons/walnut-upgrade.jpg",
    },
    {
      label: "Actual paw or nose print engraving",
      price: 12,
      image: "/images/addons/actual-print-engrave.jpg",
    },
  ];
  const total = basePrice + addons.reduce((s, a) => s + a.price, 0);

  const addonRows = addons
    .map(
      (a) => `
      <tr>
        <td style="padding:11px 0;border-bottom:1px solid ${p.line};">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              ${
                a.image
                  ? `<td width="44" style="padding-right:12px;" valign="middle">
                       <img src="${escapeHtml(assetUrl(base, a.image))}" width="36" height="36" alt="" style="display:block;width:36px;height:36px;object-fit:cover;border:1px solid ${p.line};" />
                     </td>`
                  : ""
              }
              <td valign="middle" style="font-size:13.5px;color:${p.soft};">
                <span style="color:${p.gold};font-weight:800;">+</span> ${escapeHtml(a.label)}
              </td>
              <td align="right" valign="middle" style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:16px;font-weight:900;color:${p.cream};white-space:nowrap;">
                +$${a.price}
              </td>
            </tr>
          </table>
        </td>
      </tr>`,
    )
    .join("");

  const { depositPercent, depositAmount, balanceDue } = calculateDeposit(
    total,
    "deposit",
    depositRate(params?.settings ?? DEFAULT_PUBLIC_SETTINGS),
  );

  const bodyHtml = `
    <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, thank you for trusting us with <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> keepsake. Your <strong style="color:${p.gold};">$${depositAmount} (${depositPercent}%) deposit</strong> locks in your workshop spot and scaled proof — the remaining <strong style="color:${p.cream};">$${balanceDue} balance</strong> is due only after you approve every character.
    </p>

    ${renderStageBar(2, p)}

    <!-- Visual Product + Itemized Breakdown -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};border-left:3px solid ${p.gold};margin:0 0 18px;">
      <tr>
        <td style="padding:20px 22px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:13px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${p.gold};padding-bottom:14px;">
                Order ${escapeHtml(reference)}
              </td>
              <td align="right" style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:12px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${p.sage};padding-bottom:14px;">
                Proof ${escapeHtml(facts.proof)}
              </td>
            </tr>
            <tr>
              <td colspan="2" style="padding:0 0 14px;border-bottom:1px solid ${p.line};">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td width="82" style="padding-right:14px;" valign="middle">
                      <img src="${escapeHtml(assetUrl(base, "/images/keepsake-case.webp"))}" width="72" height="72" alt="${escapeHtml(itemTitle)}" style="display:block;width:72px;height:72px;object-fit:cover;border:1px solid ${p.line};" />
                    </td>
                    <td valign="middle">
                      <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:20px;font-weight:900;text-transform:uppercase;letter-spacing:0.03em;color:${p.cream};line-height:1.1;">
                        ${escapeHtml(itemTitle)}
                      </div>
                      <div style="font-size:12.5px;color:${p.soft};margin-top:4px;">
                        Clay paw print recess + lock of fur + collar display
                      </div>
                    </td>
                    <td align="right" valign="middle" style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:20px;font-weight:900;color:${p.cream};white-space:nowrap;">
                      $${basePrice}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            ${addonRows}
            <tr>
              <td style="padding:14px 0 4px;font-size:13.5px;color:${p.soft};">
                Order total
              </td>
              <td align="right" style="padding:14px 0 4px;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:18px;font-weight:900;color:${p.cream};white-space:nowrap;">
                $${total}
              </td>
            </tr>
            <tr>
              <td style="padding:6px 0 4px;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:${p.cream};">
                ${depositPercent}% deposit
              </td>
              <td align="right" style="padding:6px 0 4px;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:26px;font-weight:900;color:${p.gold};white-space:nowrap;">
                $${depositAmount}
              </td>
            </tr>
            <tr>
              <td style="padding:2px 0 2px;font-size:13px;color:${p.soft};">
                Remaining balance <span style="color:${p.soft};">(due after proof approval)</span>
              </td>
              <td align="right" style="padding:2px 0 2px;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:16px;font-weight:800;color:${p.cream};white-space:nowrap;">
                $${balanceDue}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Engraved Plaque Text Preview -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.gold};margin:0 0 18px;">
      <tr>
        <td align="center" style="padding:20px 24px;">
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${p.gold};margin-bottom:8px;">
            Engraving wording on file
          </div>
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:28px;font-weight:900;letter-spacing:0.06em;text-transform:uppercase;color:${p.cream};line-height:1.05;">
            ${escapeHtml(petName)}
          </div>
          <div style="font-size:13px;font-weight:700;letter-spacing:0.12em;color:${p.gold};margin-top:4px;">
            ${escapeHtml(dates)}
          </div>
          <div style="font-size:14px;font-style:italic;color:${p.soft};margin-top:8px;">
            &ldquo;${escapeHtml(inscription)}&rdquo;
          </div>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13.5px;line-height:1.65;color:${p.soft};">
      <strong style="color:${p.cream};">Have a photo of their clay print or collar?</strong> Just hit reply and attach a phone photo next to a ruler — you never need to mail anything irreplaceable unless you want us to set it in.
    </p>
  `;

  return {
    id: "order-confirmation",
    name: "Order Confirmation",
    trigger: "Sent immediately when a customer submits a keepsake request on /order",
    from: FROM_ADDR,
    to: email,
    subject: `We received your keepsake request for ${petName} (${reference})`,
    preheader: `Order ${reference} locked in with $${depositAmount} deposit — scaled proof coming ${facts.proof}.`,
    html: wrapEmailLayout({
      preheader: `Order ${reference} locked in with $${depositAmount} deposit — scaled proof coming ${facts.proof}.`,
      kicker: `Order ${reference}`,
      headingCream: "We have",
      headingGold: `${petName}’s order`,
      bodyHtml,
      ctaLabel: "View order status",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      secondaryCta: { label: "Edit wording", url: `${SITE_URL}/account` },
      footnote:
        "Want to adjust spelling, dates, language, or wood choice? Reply directly to this email — revisions are always free before engraving.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Order Confirmation (${reference})`,
      ``,
      `Hi ${name},`,
      ``,
      `Thank you for trusting us with ${petName}'s keepsake. Your $${depositAmount} (${depositPercent}%) deposit locks in your workshop spot and scaled proof ${facts.proof} — the remaining $${balanceDue} balance is due only after you approve every character (deposit is 100% refundable before approval).`,
      ``,
      `Order summary:`,
      `- ${itemTitle}: $${basePrice}`,
      ...addons.map((a) => `- ${a.label}: +$${a.price}`),
      `Order total: $${total}`,
      `${depositPercent}% deposit: $${depositAmount}`,
      `Remaining balance (due after proof approval): $${balanceDue}`,
      ``,
      `Engraving details:`,
      `Pet's name: ${petName}`,
      `Dates: ${dates}`,
      `Line to engrave: "${inscription}"`,
      ``,
      `View your order status: ${SITE_URL}/account/orders/${reference}`,
      `Reply directly to this email if you want to attach a photo of your clinic's clay paw print next to a ruler.`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 4. DELIVERY CONFIRMATION EMAIL */
export function buildDeliveryConfirmationEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  deliveredDate?: string;
  deliveredLocation?: string;
  trackingNumber?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case — 8×10″";
  const deliveredDate = params?.deliveredDate ?? "Today at 2:14 PM";
  const deliveredLocation = params?.deliveredLocation ?? "Front porch · Schaumburg, IL 60173";
  const trackingNumber = params?.trackingNumber ?? "9400 1118 9922 3847 1094 52";

  const bodyHtml = `
    <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} has been delivered. We finished and packed it by hand in our Schaumburg workshop and hope it brings quiet comfort every time you pass by it.
    </p>

    ${renderStageBar(4, p)}

    <!-- Delivered Parcel Card with Product Photo -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};border-left:3px solid ${p.sage};margin:0 0 18px;">
      <tr>
        <td style="padding:20px 22px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td width="86" style="padding-right:16px;" valign="top">
                <img src="${escapeHtml(assetUrl(base, "/images/keepsake-case.webp"))}" width="76" height="76" alt="${escapeHtml(itemTitle)}" style="display:block;width:76px;height:76px;object-fit:cover;border:1px solid ${p.line};" />
              </td>
              <td valign="top">
                <span style="display:inline-block;padding:3px 9px;background-color:${p.sage};color:${p.inkOnGold};font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:11px;font-weight:900;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:8px;">
                  Delivered &middot; ${escapeHtml(reference)}
                </span>
                <div style="font-size:13.5px;line-height:1.7;color:${p.soft};">
                  <strong style="color:${p.cream};">When:</strong> ${escapeHtml(deliveredDate)}<br />
                  <strong style="color:${p.cream};">Where:</strong> ${escapeHtml(deliveredLocation)}<br />
                  <strong style="color:${p.cream};">USPS Tracking:</strong> <span style="font-family:'Courier New',Courier,monospace;color:${p.cream};">${escapeHtml(trackingNumber)}</span>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Care & Setting Guide -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:18px 22px;border-bottom:1px solid ${p.line};">
          <strong style="display:block;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;letter-spacing:0.06em;text-transform:uppercase;color:${p.gold};margin-bottom:4px;">01 &middot; Setting your clay paw print</strong>
          <span style="font-size:13.5px;line-height:1.55;color:${p.soft};">Gently seat your clinic&rsquo;s print into the custom-cut recess — archival museum putty is included inside the box if your clay print has an uneven rim.</span>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 22px;border-bottom:1px solid ${p.line};">
          <strong style="display:block;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;letter-spacing:0.06em;text-transform:uppercase;color:${p.gold};margin-bottom:4px;">02 &middot; Caring for hardwood &amp; slate</strong>
          <span style="font-size:13.5px;line-height:1.55;color:${p.soft};">Wipe gently with a dry microfiber cloth. Keep finished walnut, maple, and natural slate away from standing water or prolonged dampness.</span>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 22px;">
          <strong style="display:block;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;letter-spacing:0.06em;text-transform:uppercase;color:${p.gold};margin-bottom:4px;">03 &middot; Free remake promise</strong>
          <span style="font-size:13.5px;line-height:1.55;color:${p.soft};">If anything arrived damaged in transit or doesn&rsquo;t fit your print cleanly, reply with a quick photo and we will remake it free of charge.</span>
        </td>
      </tr>
    </table>
  `;

  return {
    id: "delivery-confirmation",
    name: "Delivery Confirmation",
    trigger: "Sent automatically when carrier tracking marks the parcel delivered",
    from: FROM_ADDR,
    to: email,
    subject: `${petName}’s keepsake has been delivered (${reference})`,
    preheader: `Delivered ${deliveredDate} — includes clay print placement tips & our free remake promise.`,
    html: wrapEmailLayout({
      preheader: `Delivered ${deliveredDate} — includes clay print placement tips & our free remake promise.`,
      kicker: `Delivered · ${reference}`,
      headingCream: `${petName}’s keepsake`,
      headingGold: "has arrived",
      bodyHtml,
      ctaLabel: "View order details",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      secondaryCta: { label: "Care & FAQ", url: `${SITE_URL}/faq` },
      footnote:
        "If anything at all isn&rsquo;t right when you open the box, just hit reply — you&rsquo;ll reach the exact person who engraved it.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Delivery Confirmation (${reference})`,
      ``,
      `Hi ${name},`,
      ``,
      `${petName}'s ${itemTitle} has been delivered.`,
      `Delivered: ${deliveredDate}`,
      `Location: ${deliveredLocation}`,
      `Tracking: ${trackingNumber}`,
      ``,
      `Setting & Care:`,
      `- Gently seat your clay paw print into the recess (museum putty is included if needed).`,
      `- Dust wood and slate with a dry microfiber cloth.`,
      `- If anything arrived damaged or doesn't fit cleanly, reply with a photo and we'll remake it free of charge.`,
      ``,
      `View order details: ${SITE_URL}/account/orders/${reference}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 5. DEPOSIT RECEIPT */
export function buildDepositReceiptEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  depositAmount?: number;
  orderTotal?: number;
  balanceDue?: number;
  paymentMethod?: string;
  paidAt?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const orderTotal = params?.orderTotal ?? 107;
  const depositAmount = params?.depositAmount ?? 53.5;
  const balanceDue = params?.balanceDue ?? Math.max(0, orderTotal - depositAmount);
  const paymentMethod = params?.paymentMethod ?? "Visa ending in 4242";
  const paidAt = params?.paidAt ?? "December 13, 2026";

  const bodyHtml = `
    ${renderStageBar(1, p)}
    <p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, your deposit for <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> keepsake has cleared. Your spot in our Schaumburg engraving queue is reserved.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 20px;">
      <tr>
        <td style="padding:16px 20px;border-bottom:1px solid ${p.line};font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:13px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${p.gold};">
          Deposit receipt &middot; ${escapeHtml(reference)}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;line-height:1.8;">
            <tr><td style="color:${p.soft};">Piece</td><td align="right" style="color:${p.cream};font-weight:600;">${escapeHtml(itemTitle)}</td></tr>
            <tr><td style="color:${p.soft};">Payment method</td><td align="right" style="color:${p.cream};">${escapeHtml(paymentMethod)}</td></tr>
            <tr><td style="color:${p.soft};">Date cleared</td><td align="right" style="color:${p.cream};">${escapeHtml(paidAt)}</td></tr>
            <tr><td style="color:${p.soft};">Order total</td><td align="right" style="color:${p.cream};">$${orderTotal.toFixed(2)}</td></tr>
            <tr><td style="color:${p.gold};font-weight:700;padding-top:6px;border-top:1px solid ${p.line};">Deposit paid today</td><td align="right" style="color:${p.gold};font-weight:700;padding-top:6px;border-top:1px solid ${p.line};">$${depositAmount.toFixed(2)}</td></tr>
            <tr><td style="color:${p.soft};">Remaining balance (due after proof approval)</td><td align="right" style="color:${p.cream};font-weight:700;">$${balanceDue.toFixed(2)}</td></tr>
          </table>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border-left:3px solid ${p.gold};">
      <tr>
        <td style="padding:14px 18px;font-size:13.5px;line-height:1.55;color:${p.soft};">
          Your deposit is <strong style="color:${p.cream};">100% refundable</strong> if you cancel anytime before approving your scaled proof. Nothing is cut until you say yes.
        </td>
      </tr>
    </table>
  `;

  return {
    id: "deposit-receipt",
    name: "Deposit Receipt",
    trigger: "Sent when the deposit clears",
    from: FROM_ADDR,
    to: email,
    subject: `Deposit receipt for ${petName}’s keepsake (${reference})`,
    preheader: `$${depositAmount.toFixed(2)} deposit cleared — 100% refundable until you approve your proof.`,
    html: wrapEmailLayout({
      preheader: `$${depositAmount.toFixed(2)} deposit cleared — 100% refundable until you approve your proof.`,
      kicker: `Receipt · ${reference}`,
      headingCream: "Deposit",
      headingGold: "received",
      bodyHtml,
      ctaLabel: "View receipt & order",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      footnote: "Keep this email for your records. Reply directly anytime if anything on your order needs a change.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Deposit Receipt (${reference})`,
      ``,
      `Hi ${name},`,
      `Your $${depositAmount.toFixed(2)} deposit for ${petName}'s ${itemTitle} cleared on ${paidAt} (${paymentMethod}).`,
      `Order total: $${orderTotal.toFixed(2)} | Remaining balance after proof approval: $${balanceDue.toFixed(2)}`,
      ``,
      `Your deposit is 100% refundable before you approve your scaled proof.`,
      `View your order: ${SITE_URL}/account/orders/${reference}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 6. FILES STILL NEEDED */
export function buildFilesNeededEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  missingItems?: string[];
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const missingItems = params?.missingItems ?? [
    "Straight-down photo of the clay paw print next to a ruler",
    "Portrait photo in clear daylight (if engraving a photo)",
  ];

  const rows = missingItems
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid ${p.line};font-size:14px;color:${p.cream};">
          <span style="color:${p.gold};font-weight:800;margin-right:8px;">&bull;</span>${escapeHtml(item)}
        </td>
      </tr>`,
    )
    .join("");

  const bodyHtml = `
    ${renderStageBar(1, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, your spot for <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> keepsake (${escapeHtml(reference)}) is safely held, and there is no rush. We just haven&rsquo;t received your photos yet, so your production ship clock hasn&rsquo;t started.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:16px 20px;">
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:13px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${p.gold};margin-bottom:8px;">
            Still needed to build your proof
          </div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            ${rows}
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:14px;line-height:1.6;color:${p.soft};">
      You can upload directly from your order page or simply <strong style="color:${p.cream};">reply to this email with the photos attached</strong> — phone photos work great.
    </p>
  `;

  return {
    id: "files-needed",
    name: "Files Still Needed",
    trigger: "Sent when a deposit is paid but no photos or print files are uploaded yet",
    from: FROM_ADDR,
    to: email,
    subject: `Whenever you’re ready — photos for ${petName}’s proof (${reference})`,
    preheader: `Your spot is held; reply with ${petName}’s photos whenever you’re ready and we’ll draft your proof.`,
    html: wrapEmailLayout({
      preheader: `Your spot is held; reply with ${petName}’s photos whenever you’re ready and we’ll draft your proof.`,
      kicker: `Waiting on files · ${reference}`,
      headingCream: "Send photos",
      headingGold: "whenever you’re ready",
      bodyHtml,
      ctaLabel: "Upload files to order",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      footnote: "Your production turnaround clock starts only after we have your files in hand. Take all the time you need.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Files Still Needed (${reference})`,
      ``,
      `Hi ${name},`,
      `Your spot for ${petName}'s keepsake is held. We haven't received your photos yet, so the ship clock hasn't started.`,
      ``,
      `Still needed:`,
      ...missingItems.map((m) => `- ${m}`),
      ``,
      `Upload here: ${SITE_URL}/account/orders/${reference}`,
      `Or simply reply to this email with your photos attached.`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 7. FILES RECEIVED */
export function buildFilesReceivedEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  fileNames?: string[];
  proofEta?: string;
  settings?: PublicSettings;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const facts = storeFacts(params?.settings ?? DEFAULT_PUBLIC_SETTINGS);
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const fileNames = params?.fileNames ?? ["biscuit-clay-paw.jpg", "biscuit-portrait-window.jpg"];
  const proofEta = params?.proofEta ?? facts.proof;

  const fileRows = fileNames
    .map(
      (f) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid ${p.line};font-size:13.5px;color:${p.cream};font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
          ✓ ${escapeHtml(f)}
        </td>
      </tr>`,
    )
    .join("");

  const bodyHtml = `
    ${renderStageBar(2, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, we have all of <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> files in hand and they look clear and ready to trace. Your scaled engraving proof is now being prepared and will arrive by email <strong style="color:${p.cream};">${escapeHtml(proofEta)}</strong>.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:16px 20px;">
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:13px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${p.gold};margin-bottom:8px;">
            Files checked in (${fileNames.length})
          </div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            ${fileRows}
          </table>
        </td>
      </tr>
    </table>
  `;

  return {
    id: "files-received",
    name: "Files Received",
    trigger: "Sent when all required photos/paw prints are received and proof prep begins",
    from: FROM_ADDR,
    to: email,
    subject: `We have ${petName}’s files — your proof is underway (${reference})`,
    preheader: `All ${fileNames.length} files checked in. Expect your scaled engraving proof ${proofEta}.`,
    html: wrapEmailLayout({
      preheader: `All ${fileNames.length} files checked in. Expect your scaled engraving proof ${proofEta}.`,
      kicker: `Files checked in · ${reference}`,
      headingCream: "Files received —",
      headingGold: "proof underway",
      bodyHtml,
      ctaLabel: "Track your order",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      footnote: "Want to tweak the spelling, dates, or layout before we send the proof? Just reply to this email.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Files Received (${reference})`,
      ``,
      `Hi ${name},`,
      `We received ${petName}'s files and checked them for clean engraving detail:`,
      ...fileNames.map((f) => `- ${f}`),
      ``,
      `Your scaled engraving proof will be emailed ${proofEta}.`,
      `Track your order: ${SITE_URL}/account/orders/${reference}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 8. PROOF READY */
export function buildProofReadyEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  inscription?: string;
  proofImageUrl?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const inscription = params?.inscription ?? "Biscuit · 2011 — 2026 · Good boy. Always.";
  const proofSrc = params?.proofImageUrl ?? assetUrl(base, "/images/keepsake-case.webp");

  const bodyHtml = `
    ${renderStageBar(2, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, your scaled proof for <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} is ready for your review. Please check the spelling, dates, paw cutout sizing, and spacing closely — revisions are always free.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 20px;">
      <tr>
        <td>
          <img src="${escapeHtml(proofSrc)}" width="540" alt="Scaled engraving proof for ${escapeHtml(petName)}" style="display:block;width:100%;height:auto;" />
        </td>
      </tr>
      <tr>
        <td style="padding:14px 18px;border-top:1px solid ${p.line};font-size:13px;color:${p.soft};">
          <strong style="color:${p.gold};text-transform:uppercase;letter-spacing:0.08em;font-size:11px;">Inscription on proof:</strong><br />
          <span style="color:${p.cream};">${escapeHtml(inscription)}</span>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13.5px;line-height:1.6;color:${p.soft};">
      Nothing will be engraved until you approve this proof. Want a different font, tighter spacing, or a small wording change? Just hit reply and tell us what to adjust.
    </p>
  `;

  return {
    id: "proof-ready",
    name: "Proof Ready",
    trigger: "Sent when the workshop uploads a scaled proof for customer approval",
    from: FROM_ADDR,
    to: email,
    subject: `Your proof for ${petName} is ready to review (${reference})`,
    preheader: `Check spelling, dates, and paw cutout sizing — free revisions until it feels right.`,
    html: wrapEmailLayout({
      preheader: `Check spelling, dates, and paw cutout sizing — free revisions until it feels right.`,
      kicker: `Proof ready · ${reference}`,
      headingCream: `${petName}’s proof`,
      headingGold: "is ready",
      bodyHtml,
      ctaLabel: "Review & approve proof",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      secondaryCta: { label: "Request changes by email", url: `mailto:${CONTACT_EMAIL}?subject=Proof%20changes%20for%20${reference}` },
      footnote: "Once you approve, we&rsquo;ll queue your piece for engraving and send your confirmed ship-by date.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Proof Ready (${reference})`,
      ``,
      `Hi ${name},`,
      `Your scaled proof for ${petName}'s ${itemTitle} is ready to review.`,
      `Inscription: ${inscription}`,
      ``,
      `Review & approve here: ${SITE_URL}/account/orders/${reference}`,
      `Or reply directly to this email with any changes — revisions are free and nothing is cut until you approve.`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 9. PROOF REMINDER */
export function buildProofReminderEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  daysWaiting?: number;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const daysWaiting = params?.daysWaiting ?? 4;

  const bodyHtml = `
    ${renderStageBar(2, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, just a gentle check-in — <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> proof has been sitting in your inbox for about ${daysWaiting} days. Sometimes proof emails slip into Promotions or Spam, or you simply need a quiet evening to look at it.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border-left:3px solid ${p.gold};">
      <tr>
        <td style="padding:16px 20px;font-size:14px;line-height:1.6;color:${p.soft};">
          There is zero rush and your spot stays reserved. Whenever you&rsquo;re ready, open the proof below to approve it or reply with any edits you&rsquo;d like us to make.
        </td>
      </tr>
    </table>
  `;

  return {
    id: "proof-reminder",
    name: "Proof Reminder",
    trigger: "Sent gently if a proof has not been answered after a few days",
    from: FROM_ADDR,
    to: email,
    subject: `Gentle check-in: ${petName}’s proof is waiting (${reference})`,
    preheader: `No rush at all — your spot stays held until you approve or request edits.`,
    html: wrapEmailLayout({
      preheader: `No rush at all — your spot stays held until you approve or request edits.`,
      kicker: `Proof waiting · ${reference}`,
      headingCream: "No rush —",
      headingGold: "your proof is saved",
      bodyHtml,
      ctaLabel: "Open proof",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      footnote: "If you&rsquo;d like us to hold off for a few weeks, just reply and let us know.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Proof Check-In (${reference})`,
      ``,
      `Hi ${name},`,
      `Just a gentle check-in that ${petName}'s proof is waiting whenever you have a quiet moment.`,
      `There is zero rush and your spot stays held.`,
      ``,
      `View proof: ${SITE_URL}/account/orders/${reference}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 10. PROOF APPROVED */
export function buildProofApprovedEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  promisedShipBy?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const promisedShipBy = params?.promisedShipBy ?? "Friday, December 18, 2026";

  const bodyHtml = `
    ${renderStageBar(3, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, thank you — we&rsquo;ve logged your approval for <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} and queued it for the workshop bench.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:18px 20px;">
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:12px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${p.gold};margin-bottom:6px;">
            Confirmed ship-by date
          </div>
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:28px;font-weight:900;text-transform:uppercase;color:${p.cream};">
            ${escapeHtml(promisedShipBy)}
          </div>
          <div style="font-size:13px;color:${p.soft};margin-top:6px;">
            Order ${escapeHtml(reference)} &middot; Hand-engraved &amp; hand-finished in Schaumburg, IL
          </div>
        </td>
      </tr>
    </table>
  `;

  return {
    id: "proof-approved",
    name: "Proof Approved",
    trigger: "Sent when the customer approves the proof, confirming the ship-by date",
    from: FROM_ADDR,
    to: email,
    subject: `Proof approved — ${petName}’s keepsake ships by ${promisedShipBy} (${reference})`,
    preheader: `Approved and queued for engraving. Confirmed ship-by date: ${promisedShipBy}.`,
    html: wrapEmailLayout({
      preheader: `Approved and queued for engraving. Confirmed ship-by date: ${promisedShipBy}.`,
      kicker: `Approved · ${reference}`,
      headingCream: "Proof approved —",
      headingGold: "queued to craft",
      bodyHtml,
      ctaLabel: "View order timeline",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      footnote: "We&rsquo;ll email you again when engraving starts and as soon as your finished piece is ready.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Proof Approved (${reference})`,
      ``,
      `Hi ${name},`,
      `Your proof for ${petName}'s ${itemTitle} is approved and queued for our workshop.`,
      `Confirmed ship-by date: ${promisedShipBy}`,
      ``,
      `View order: ${SITE_URL}/account/orders/${reference}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 11. IN PRODUCTION */
export function buildInProductionEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  promisedShipBy?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const promisedShipBy = params?.promisedShipBy ?? "Friday, December 18, 2026";

  const bodyHtml = `
    ${renderStageBar(3, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} is on the bench today. We&rsquo;re cutting, laser-engraving your approved layout, hand-sanding, and applying the matte oil finish.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border-left:3px solid ${p.gold};">
      <tr>
        <td style="padding:16px 20px;font-size:14px;line-height:1.6;color:${p.soft};">
          <strong style="color:${p.cream};">On schedule:</strong> Expected to finish curing and ship by <strong style="color:${p.gold};">${escapeHtml(promisedShipBy)}</strong>.
        </td>
      </tr>
    </table>
  `;

  return {
    id: "in-production",
    name: "In Production",
    trigger: "Sent when the order moves to Engraving in the workshop",
    from: FROM_ADDR,
    to: email,
    subject: `On the bench today: ${petName}’s keepsake (${reference})`,
    preheader: `Engraving and hand-finishing has started in Schaumburg — on track for ${promisedShipBy}.`,
    html: wrapEmailLayout({
      preheader: `Engraving and hand-finishing has started in Schaumburg — on track for ${promisedShipBy}.`,
      kicker: `Engraving · ${reference}`,
      headingCream: "On the bench",
      headingGold: "in Schaumburg",
      bodyHtml,
      ctaLabel: "Check order status",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      footnote: "Next email from us will include your remaining balance link (if any) and shipping/pickup details.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — In Production (${reference})`,
      ``,
      `Hi ${name},`,
      `${petName}'s ${itemTitle} is on the bench today for engraving and hand-finishing.`,
      `On track to ship by: ${promisedShipBy}`,
      ``,
      `Track order: ${SITE_URL}/account/orders/${reference}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 12. DELAY OPTION NOTICE (FTC MAIL ORDER RULE — 16 CFR 435 REQUIRED) */
export function buildDelayNoticeEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  originalShipBy?: string;
  revisedShipBy?: string;
  reason?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const originalShipBy = params?.originalShipBy ?? "Friday, December 18, 2026";
  const revisedShipBy = params?.revisedShipBy ?? "Wednesday, December 23, 2026";
  const reason =
    params?.reason ??
    "A hairline grain check appeared in the first walnut board after engraving, so we are remaking the frame from fresh select walnut rather than shipping an imperfect piece.";

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, we are writing ahead of your original ship-by date for <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> keepsake (${escapeHtml(reference)}) because our ship date needs to move by a few days.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 20px;">
      <tr>
        <td style="padding:16px 20px;border-bottom:1px solid ${p.line};">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;line-height:1.8;">
            <tr><td style="color:${p.soft};">Original ship-by date</td><td align="right" style="color:${p.soft};text-decoration:line-through;">${escapeHtml(originalShipBy)}</td></tr>
            <tr><td style="color:${p.gold};font-weight:700;">New definite ship-by date</td><td align="right" style="color:${p.gold};font-weight:700;">${escapeHtml(revisedShipBy)}</td></tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 20px;font-size:13.5px;line-height:1.6;color:${p.soft};">
          <strong style="color:${p.cream};">Why:</strong> ${escapeHtml(reason)}
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border-left:3px solid ${p.gold};">
      <tr>
        <td style="padding:16px 20px;font-size:13.5px;line-height:1.65;color:${p.soft};">
          <strong style="color:${p.cream};">Your choice (FTC Mail Order Rule):</strong><br />
          &bull; <strong style="color:${p.cream};">Keep the new ship date:</strong> You don&rsquo;t need to do anything — if we don&rsquo;t hear from you before ${escapeHtml(revisedShipBy)}, we&rsquo;ll treat that as your consent to the revised date.<br />
          &bull; <strong style="color:${p.cream};">Cancel for a prompt 100% refund:</strong> Click the cancel button below or reply &ldquo;CANCEL&rdquo; anytime before shipment and we will refund every dollar paid promptly to your original payment method.
        </td>
      </tr>
    </table>
  `;

  return {
    id: "delay-notice",
    name: "Delay Option Notice (FTC)",
    trigger: "Legally required BEFORE a promised ship date slips (16 CFR 435)",
    from: FROM_ADDR,
    to: email,
    subject: `Updated ship date (or free full refund) for ${petName}’s keepsake (${reference})`,
    preheader: `New ship-by date ${revisedShipBy} — keep the order or cancel for a prompt 100% refund.`,
    html: wrapEmailLayout({
      preheader: `New ship-by date ${revisedShipBy} — keep the order or cancel for a prompt 100% refund.`,
      kicker: `Ship date update · ${reference}`,
      headingCream: "Updated ship date",
      headingGold: "& refund option",
      bodyHtml,
      ctaLabel: "Keep new ship date",
      ctaUrl: `${SITE_URL}/account/orders/${reference}?consent=1`,
      secondaryCta: {
        label: "Cancel for full refund",
        url: `mailto:${CONTACT_EMAIL}?subject=CANCEL%20${reference}%20full%20refund`,
      },
      footnote: "We never charge any fee when a delay is on our side. Full refunds are issued promptly to your original payment method.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Delay Option Notice (${reference})`,
      ``,
      `Hi ${name},`,
      `Your original ship-by date (${originalShipBy}) for ${petName}'s keepsake is moving to ${revisedShipBy}.`,
      `Reason: ${reason}`,
      ``,
      `Your options:`,
      `1. Keep the new date (${revisedShipBy}): no action needed (silence before shipment counts as consent for a delay of 30 days or less).`,
      `2. Cancel for a prompt 100% refund: reply "CANCEL" to this email before shipment.`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 13. BALANCE DUE */
export function buildBalanceDueEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  depositPaid?: number;
  balanceDue?: number;
  fulfillment?: "shipping" | "pickup";
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const depositPaid = params?.depositPaid ?? 53.5;
  const balanceDue = params?.balanceDue ?? 53.5;
  const fulfillment = params?.fulfillment ?? "shipping";

  const bodyHtml = `
    ${renderStageBar(3, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} is finished and inspected. Once your remaining balance is settled, we&rsquo;ll ${fulfillment === "pickup" ? "send your Schaumburg pickup window right away" : "drop it off with USPS and email your tracking number"}.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;line-height:1.8;">
            <tr><td style="color:${p.soft};">Deposit already paid</td><td align="right" style="color:${p.cream};">$${depositPaid.toFixed(2)}</td></tr>
            <tr><td style="color:${p.gold};font-weight:700;padding-top:6px;border-top:1px solid ${p.line};">Remaining balance due</td><td align="right" style="color:${p.gold};font-weight:700;font-size:18px;padding-top:6px;border-top:1px solid ${p.line};">$${balanceDue.toFixed(2)}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  `;

  return {
    id: "balance-due",
    name: "Balance Due",
    trigger: "Sent when the finished keepsake is ready and the remaining balance is due",
    from: FROM_ADDR,
    to: email,
    subject: `${petName}’s keepsake is finished — remaining balance ($${balanceDue.toFixed(2)}) (${reference})`,
    preheader: `Finished and inspected in Schaumburg. Pay the remaining $${balanceDue.toFixed(2)} balance to release for ${fulfillment}.`,
    html: wrapEmailLayout({
      preheader: `Finished and inspected in Schaumburg. Pay the remaining $${balanceDue.toFixed(2)} balance to release for ${fulfillment}.`,
      kicker: `Balance due · ${reference}`,
      headingCream: "Finished & ready —",
      headingGold: "final balance",
      bodyHtml,
      ctaLabel: `Pay $${balanceDue.toFixed(2)} balance`,
      ctaUrl: `${SITE_URL}/account/orders/${reference}?pay=balance`,
      footnote: "Want to see a photo of the finished piece before paying the balance? Just hit reply and we&rsquo;ll send one right over.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Final Balance Due (${reference})`,
      ``,
      `Hi ${name},`,
      `${petName}'s ${itemTitle} is finished and inspected.`,
      `Deposit paid: $${depositPaid.toFixed(2)} | Remaining balance due: $${balanceDue.toFixed(2)}`,
      ``,
      `Pay remaining balance: ${SITE_URL}/account/orders/${reference}?pay=balance`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 14. READY FOR PICKUP */
export function buildReadyPickupEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  pickupAddress?: string;
  pickupHours?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const pickupAddress = params?.pickupAddress ?? "Lasting Paws Workshop · 1240 E Higgins Rd, Schaumburg, IL 60173";
  const pickupHours = params?.pickupHours ?? "Tue–Fri 10am–6pm & Sat 10am–2pm (or reply to arrange another time)";

  const bodyHtml = `
    ${renderStageBar(4, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} is wrapped, boxed, and waiting for you at our Schaumburg workshop.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:18px 20px;font-size:14px;line-height:1.7;">
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:12px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${p.gold};margin-bottom:6px;">
            Schaumburg pickup details
          </div>
          <strong style="color:${p.cream};">${escapeHtml(pickupAddress)}</strong><br />
          <span style="color:${p.soft};">Hours: ${escapeHtml(pickupHours)}</span><br />
          <span style="color:${p.soft};">Reference: <strong style="color:${p.cream};">${escapeHtml(reference)}</strong></span>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13.5px;line-height:1.6;color:${p.soft};">
      Feel free to bring ${escapeHtml(petName)}&rsquo;s clay paw print with you if you&rsquo;d like us to seat it into the recess together before you head home.
    </p>
  `;

  return {
    id: "ready-pickup",
    name: "Ready for Pickup",
    trigger: "Sent when a local pickup order is boxed and ready in Schaumburg",
    from: FROM_ADDR,
    to: email,
    subject: `${petName}’s keepsake is ready for pickup in Schaumburg (${reference})`,
    preheader: `Boxed and waiting at our Schaumburg workshop — hours & address inside.`,
    html: wrapEmailLayout({
      preheader: `Boxed and waiting at our Schaumburg workshop — hours & address inside.`,
      kicker: `Ready for pickup · ${reference}`,
      headingCream: "Ready for",
      headingGold: "Schaumburg pickup",
      bodyHtml,
      ctaLabel: "View pickup details",
      ctaUrl: `${SITE_URL}/account/orders/${reference}`,
      footnote: "Just reply to this email with a rough time you plan to swing by so we have it waiting at the front table.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Ready for Pickup (${reference})`,
      ``,
      `Hi ${name},`,
      `${petName}'s ${itemTitle} is boxed and ready for pickup.`,
      `Address: ${pickupAddress}`,
      `Hours: ${pickupHours}`,
      ``,
      `Reply to let us know roughly when you'd like to stop by.`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 15. SHIPPED */
export function buildShippedEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  carrier?: string;
  trackingNumber?: string;
  estimatedArrival?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const carrier = params?.carrier ?? "USPS Priority Mail";
  const trackingNumber = params?.trackingNumber ?? "9405 5112 0621 3849 1204 88";
  const estimatedArrival = params?.estimatedArrival ?? transitText();
  const cleanTrack = trackingNumber.replace(/\s+/g, "");

  const bodyHtml = `
    ${renderStageBar(4, p)}
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} has been packed in double-wall foam and handed off to ${escapeHtml(carrier)}.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;line-height:1.8;">
            <tr><td style="color:${p.soft};">Carrier</td><td align="right" style="color:${p.cream};font-weight:600;">${escapeHtml(carrier)}</td></tr>
            <tr><td style="color:${p.soft};">Tracking number</td><td align="right" style="color:${p.gold};font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${escapeHtml(trackingNumber)}</td></tr>
            <tr><td style="color:${p.soft};">Estimated arrival</td><td align="right" style="color:${p.cream};">${escapeHtml(estimatedArrival)}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  `;

  return {
    id: "shipped",
    name: "Shipped",
    trigger: "Sent automatically when a carrier tracking number is saved on the order",
    from: FROM_ADDR,
    to: email,
    subject: `${petName}’s keepsake is on its way (${reference})`,
    preheader: `Shipped via ${carrier} — tracking ${trackingNumber}.`,
    html: wrapEmailLayout({
      preheader: `Shipped via ${carrier} — tracking ${trackingNumber}.`,
      kicker: `Shipped · ${reference}`,
      headingCream: `${petName}’s keepsake`,
      headingGold: "is on its way",
      bodyHtml,
      ctaLabel: "Track package",
      ctaUrl: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(cleanTrack)}`,
      secondaryCta: { label: "View order", url: `${SITE_URL}/account/orders/${reference}` },
      footnote: "Carrier tracking can take a few hours after drop-off to show the first scan.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Shipped (${reference})`,
      ``,
      `Hi ${name},`,
      `${petName}'s ${itemTitle} has shipped via ${carrier}.`,
      `Tracking: ${trackingNumber}`,
      `Estimated arrival: ${estimatedArrival}`,
      `Track here: https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(cleanTrack)}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 16. CANCELLATION & REFUND */
export function buildCancellationRefundEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  stage?: string;
  refundAmount?: number;
  feeRetained?: number;
  taxRefunded?: number;
  paymentMethod?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const stage = params?.stage ?? "before proof approval";
  const refundAmount = params?.refundAmount ?? 53.5;
  const feeRetained = params?.feeRetained ?? 0;
  const taxRefunded = params?.taxRefunded ?? 0;
  const paymentMethod = params?.paymentMethod ?? "Visa ending in 4242";

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, we&rsquo;ve cancelled order <strong style="color:${p.cream};">${escapeHtml(reference)}</strong> for ${escapeHtml(petName)} (${escapeHtml(stage)}) and initiated your refund.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;line-height:1.8;">
            <tr><td style="color:${p.soft};">Refund amount</td><td align="right" style="color:${p.gold};font-weight:700;">$${refundAmount.toFixed(2)}</td></tr>
            ${taxRefunded > 0 ? `<tr><td style="color:${p.soft};">Tax refunded</td><td align="right" style="color:${p.cream};">$${taxRefunded.toFixed(2)}</td></tr>` : ""}
            <tr><td style="color:${p.soft};">Cancellation fee retained</td><td align="right" style="color:${p.cream};">$${feeRetained.toFixed(2)}</td></tr>
            <tr><td style="color:${p.soft};">Refunded to</td><td align="right" style="color:${p.cream};">${escapeHtml(paymentMethod)}</td></tr>
            <tr><td style="color:${p.soft};">Bank posting time</td><td align="right" style="color:${p.cream};">3–5 business days</td></tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13.5px;line-height:1.6;color:${p.soft};">
      If you mailed us a collar, fur clipping, or clay print, we will return it carefully packaged at no cost. Reply anytime if you need anything else.
    </p>
  `;

  return {
    id: "cancellation-refund",
    name: "Cancellation & Refund",
    trigger: "Sent when an order is cancelled and a refund is recorded",
    from: FROM_ADDR,
    to: email,
    subject: `Order cancelled & $${refundAmount.toFixed(2)} refund issued (${reference})`,
    preheader: `Order ${reference} cancelled (${stage}). $${refundAmount.toFixed(2)} refunded to ${paymentMethod}.`,
    html: wrapEmailLayout({
      preheader: `Order ${reference} cancelled (${stage}). $${refundAmount.toFixed(2)} refunded to ${paymentMethod}.`,
      kicker: `Cancelled · ${reference}`,
      headingCream: "Order cancelled",
      headingGold: "& refund issued",
      bodyHtml,
      ctaLabel: "View refund policy",
      ctaUrl: `${SITE_URL}/refunds`,
      footnote: "Keep this email as your refund confirmation. If you decide to revisit a keepsake months from now, we&rsquo;ll be right here.",
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Cancellation & Refund (${reference})`,
      ``,
      `Hi ${name},`,
      `Order ${reference} for ${petName} has been cancelled (${stage}).`,
      `Refund issued: $${refundAmount.toFixed(2)} to ${paymentMethod} (posts in 3-5 business days).`,
      `Cancellation fee retained: $${feeRetained.toFixed(2)}`,
      `— Lasting Paws, Schaumburg, IL`,
    ].join("\n"),
  };
}

/* 17. REVIEW REQUEST (COMMERCIAL — INCLUDES CAN-SPAM OPT-OUT + POSTAL ADDRESS) */
export function buildReviewRequestEmail(params?: {
  customerName?: string;
  email?: string;
  reference?: string;
  petName?: string;
  itemTitle?: string;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const reference = params?.reference ?? "LP-2614";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case";

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, we hope <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> ${escapeHtml(itemTitle)} has found a quiet spot in your home.
    </p>
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      We&rsquo;re a small two-person workshop in Schaumburg, and almost every family who finds us does so because another pet owner left a short honest note. If you feel up to sharing a sentence or two about how ${escapeHtml(petName)}&rsquo;s piece turned out, it means the world to us.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border-left:3px solid ${p.gold};">
      <tr>
        <td style="padding:14px 18px;font-size:13.5px;line-height:1.55;color:${p.soft};">
          No pressure at all — and if anything about the piece wasn&rsquo;t perfect, please hit reply first so we can make it right.
        </td>
      </tr>
    </table>
  `;

  return {
    id: "review-request",
    name: "Review Request",
    trigger: "Commercial · Sent 2–3 weeks after delivery (honors opt-out & suppression list)",
    from: FROM_ADDR,
    to: email,
    subject: `Thinking of ${petName} — how did your keepsake turn out?`,
    preheader: `A quick, no-pressure note from our Schaumburg workshop.`,
    html: wrapEmailLayout({
      preheader: `A quick, no-pressure note from our Schaumburg workshop.`,
      kicker: `Workshop note · ${reference}`,
      headingCream: "How did it",
      headingGold: "turn out?",
      bodyHtml,
      ctaLabel: "Share a short note",
      ctaUrl: `${SITE_URL}/account/orders/${reference}?review=1`,
      commercial: true,
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Thinking of ${petName}`,
      ``,
      `Hi ${name},`,
      `We hope ${petName}'s ${itemTitle} has found a quiet spot in your home.`,
      `If you feel up to leaving a short note for other families, you can share it here:`,
      `${SITE_URL}/account/orders/${reference}?review=1`,
      ``,
      `Lasting Paws Workshop · 1240 E Higgins Rd, Schaumburg, IL 60173`,
      `Unsubscribe: ${SITE_URL}/account?unsubscribe=1`,
    ].join("\n"),
  };
}

/* 18. ABANDONED CART (COMMERCIAL — INCLUDES CAN-SPAM OPT-OUT + POSTAL ADDRESS) */
export function buildAbandonedCartEmail(params?: {
  customerName?: string;
  email?: string;
  petName?: string;
  itemTitle?: string;
  itemPrice?: number;
  settings?: PublicSettings;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
  const name = params?.customerName ?? "Sample Customer";
  const email = params?.email ?? "you@example.com";
  const petName = params?.petName ?? "Biscuit";
  const itemTitle = params?.itemTitle ?? "The Keepsake Case (10×12″ Walnut)";
  const itemPrice = params?.itemPrice ?? 85;
  const deposit = calculateDeposit(itemPrice, "deposit", depositRate(params?.settings ?? DEFAULT_PUBLIC_SETTINGS)).depositAmount;

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, we saved the keepsake you started for <strong style="color:${p.cream};">${escapeHtml(petName)}</strong> in case today simply wasn&rsquo;t the right moment to finish it.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${p.bg};border:1px solid ${p.line};margin:0 0 18px;">
      <tr>
        <td width="110" valign="top">
          <img src="${escapeHtml(assetUrl(base, "/images/keepsake-case.webp"))}" width="110" height="110" alt="${escapeHtml(itemTitle)}" style="display:block;width:110px;height:110px;object-fit:cover;" />
        </td>
        <td style="padding:14px 18px;" valign="middle">
          <div style="font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:19px;font-weight:900;text-transform:uppercase;color:${p.cream};">
            ${escapeHtml(itemTitle)}
          </div>
          <div style="font-size:13.5px;color:${p.gold};font-weight:700;margin-top:4px;">
            $${itemPrice.toFixed(2)} total &middot; $${deposit.toFixed(2)} refundable deposit to see your proof
          </div>
          <div style="font-size:12.5px;color:${p.soft};margin-top:4px;">
            No photos required today — you can email them whenever you&rsquo;re ready.
          </div>
        </td>
      </tr>
    </table>
  `;

  return {
    id: "abandoned-cart",
    name: "Saved Bag Reminder",
    trigger: "Commercial · Sent gently once if a started keepsake is left in the bag (honors opt-out)",
    from: FROM_ADDR,
    to: email,
    subject: `We saved ${petName}’s keepsake for whenever you’re ready`,
    preheader: `No rush at all — your saved bag is waiting whenever the moment feels right.`,
    html: wrapEmailLayout({
      preheader: `No rush at all — your saved bag is waiting whenever the moment feels right.`,
      kicker: "Saved bag",
      headingCream: "Saved for",
      headingGold: "when you’re ready",
      bodyHtml,
      ctaLabel: "Return to your bag",
      ctaUrl: `${SITE_URL}/bag`,
      secondaryCta: { label: "Ask a question", url: `mailto:${CONTACT_EMAIL}?subject=Question%20about%20my%20keepsake` },
      footnote: "We&rsquo;ll only send this reminder once — never a countdown timer or pushy sales chain.",
      commercial: true,
      palette: p,
      assetBase: base,
    }),
    text: [
      `LASTING PAWS — Saved Bag`,
      ``,
      `Hi ${name},`,
      `We saved ${itemTitle} ($${itemPrice.toFixed(2)} — $${deposit.toFixed(2)} refundable deposit to see your proof) for ${petName} whenever you're ready.`,
      `Return to your bag: ${SITE_URL}/bag`,
      ``,
      `Lasting Paws Workshop · 1240 E Higgins Rd, Schaumburg, IL 60173`,
      `Unsubscribe: ${SITE_URL}/account?unsubscribe=1`,
    ].join("\n"),
  };
}

export function getAllSampleEmails(opts?: {
  settings?: PublicSettings;
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail[] {
  return [
    buildOrderConfirmationEmail(opts),
    buildConfirmEmail(opts),
    buildWelcomeSignupEmail(opts),
    buildDepositReceiptEmail(opts),
    buildFilesNeededEmail(opts),
    buildFilesReceivedEmail(opts),
    buildProofReadyEmail(opts),
    buildProofReminderEmail(opts),
    buildProofApprovedEmail(opts),
    buildInProductionEmail(opts),
    buildDelayNoticeEmail(opts),
    buildBalanceDueEmail(opts),
    buildReadyPickupEmail(opts),
    buildShippedEmail(opts),
    buildDeliveryConfirmationEmail(opts),
    buildCancellationRefundEmail(opts),
    buildReviewRequestEmail(opts),
    buildAbandonedCartEmail(opts),
  ];
}
