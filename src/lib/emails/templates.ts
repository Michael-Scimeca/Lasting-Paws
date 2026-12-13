export type EmailTemplateId =
  | "confirm-email"
  | "welcome-signup"
  | "order-confirmation"
  | "delivery-confirmation";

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

const SITE_URL = "https://lastingpaws.example";
const FROM_ADDR = "Lasting Paws <hello@lastingpaws.example>";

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
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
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
          <strong style="display:block;font-family:'Barlow Condensed',Impact,'Arial Narrow',Arial,sans-serif;font-size:15px;letter-spacing:0.05em;text-transform:uppercase;color:${p.gold};margin-bottom:3px;">01 &middot; 50% deposit &amp; proof before we cut</strong>
          <span style="font-size:13.5px;line-height:1.55;color:${p.soft};">A 50% deposit locks in your workshop spot and scaled proof — 100% refundable if you cancel before approving.</span>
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
      `- 50% deposit locks in your workshop spot & scaled proof — 100% refundable before you approve.`,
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
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail {
  const p = params?.palette ?? DEFAULT_EMAIL_PALETTE;
  const base = params?.assetBase ?? "";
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

  const depositAmount = Math.round(total * 0.5);
  const balanceDue = Math.max(0, total - depositAmount);

  const bodyHtml = `
    <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:${p.soft};">
      Hi <strong style="color:${p.cream};">${escapeHtml(name)}</strong>, thank you for trusting us with <strong style="color:${p.cream};">${escapeHtml(petName)}&rsquo;s</strong> keepsake. Your <strong style="color:${p.gold};">$${depositAmount} (50%) deposit</strong> locks in your workshop spot and scaled proof — the remaining <strong style="color:${p.cream};">$${balanceDue} balance</strong> is due only after you approve every character.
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
                Proof within 24 hours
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
                50% Deposit to lock in order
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
    preheader: `Order ${reference} locked in with $${depositAmount} deposit — scaled proof coming within 24 hours.`,
    html: wrapEmailLayout({
      preheader: `Order ${reference} locked in with $${depositAmount} deposit — scaled proof coming within 24 hours.`,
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
      `Thank you for trusting us with ${petName}'s keepsake. Your $${depositAmount} (50%) deposit locks in your workshop spot and scaled proof within 24 hours — the remaining $${balanceDue} balance is due only after you approve every character (deposit is 100% refundable before approval).`,
      ``,
      `Order summary:`,
      `- ${itemTitle}: $${basePrice}`,
      ...addons.map((a) => `- ${a.label}: +$${a.price}`),
      `Order total: $${total}`,
      `50% Deposit to lock in order: $${depositAmount}`,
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

export function getAllSampleEmails(opts?: {
  palette?: EmailPalette;
  assetBase?: string;
}): RenderedEmail[] {
  return [
    buildConfirmEmail(opts),
    buildWelcomeSignupEmail(opts),
    buildOrderConfirmationEmail(opts),
    buildDeliveryConfirmationEmail(opts),
  ];
}
