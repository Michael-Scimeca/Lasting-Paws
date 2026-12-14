"use client";

import { useState } from "react";
import {
  BOX_INSERTS,
  INSERT_ANTIPATTERNS,
  INSERT_PRINCIPLE,
  SUPPLY_LINES,
  SUPPLY_NOTES,
} from "@/data/packaging-supplies";

interface PackagingKit {
  id: string;
  tier: string;
  title: string;
  appliesTo: string;
  boxSpec: string;
  estCost: string;
  weightRange: string;
  image: string;
  layers: string[];
  whyItWorks: string;
}

const PACKAGING_KITS: PackagingKit[] = [
  {
    id: "case",
    tier: "01 · Flagship Heirloom Box",
    title: "Keepsake Cases & Large Frames",
    appliesTo: "The Keepsake Case (8×10″ & 10×12″), Paw Print Frame, Photo Collar Frame, Large Memory Chest",
    boxSpec: "14×12×4″ ECT-32 Kraft Corrugated Mailer (front tuck-lock)",
    estCost: "$4.15 / order",
    weightRange: "2.2 – 3.8 lbs (USPS Ground Advantage)",
    image: "/images/packaging/pack-keepsake-case.jpg?v=2",
    layers: [
      "Glass / acrylic wiped lint-free with microfiber + protective glassine interleaving sheet",
      "Wrapped cleanly in 2 sheets of acid-free warm cream tissue paper, folded like a gift",
      "Perimeter cushioned with expandable brown kraft honeycomb wrap (zero plastic bubble wrap)",
      "Matte charcoal & gold folded sympathy/care card tied with natural jute twine + antique-gold wax paw seal",
      "Sealed externally with water-activated kraft paper tape (no loud branded box outside — discreet grief delivery)",
    ],
    whyItWorks:
      "Opening a memorial box shouldn't feel like an Amazon parcel. Acid-free cream tissue, kraft honeycomb, and a quiet wax-sealed care card create a calm, deeply respectful unboxing while protecting glass and corners.",
  },
  {
    id: "small-box",
    tier: "02 · Rigid Keepsake Presentation",
    title: "Fur Boxes, Whisker Boxes & Glass Vials",
    appliesTo: "Fur Keepsake Box, Cat Whisker Keepsake Box, Corked Fur Vial Stand, Paw-Cutout Fur Window, Photo Memory Cube",
    boxSpec: "7×7×3″ Matte Deep-Charcoal Rigid Gift Box inside 8×8×4″ Kraft Outer Shipper",
    estCost: "$3.85 / order",
    weightRange: "0.9 – 1.8 lbs",
    image: "/images/packaging/pack-small-box.jpg?v=2",
    layers: [
      "Glass fur vial or sliding acrylic lid wrapped separately in soft kraft honeycomb sleeve",
      "Keepsake nestled into charcoal wool-felt or die-cut black foam cradle inside the matte charcoal box",
      "Cream cotton cardstock care & placement card resting right on top when the lid lifts",
      "Closed with a single small brushed-gold round seal sticker",
      "Double-boxed inside a snug kraft outer shipper so the presentation box arrives pristine",
    ],
    whyItWorks:
      "Many families keep the presentation box on a shelf or give it directly as a sympathy gift. The dark charcoal box matches Lasting Paws' exact palette.",
  },
  {
    id: "slate",
    tier: "03 · Heavy Stone Armor Pack",
    title: "Natural Slate Plaques, Coasters & Garden Stakes",
    appliesTo: "Natural Slate Wall Plaque, Slate Portrait Plaque, Slate Coaster Set (4), Slate Garden Stake",
    boxSpec: "12×10×3″ 200-lb Double-Wall Corrugated Box + Corner Guards",
    estCost: "$4.90 / order",
    weightRange: "2.5 – 5.2 lbs",
    image: "/images/packaging/pack-slate-plaque.jpg?v=2",
    layers: [
      "Mineral-oiled slate sealed in wax-free glassine sheet so stone dust never scuffs the face",
      "Wrapped tightly in 3 passes of expandable kraft honeycomb paper (acts like shock-absorbing suspension)",
      "Fitted corrugated cardboard corner protectors on all 4 corners + 1″ kraft crinkle bed top and bottom",
      "Cream stone-care card tucked above the top pad (indoor mineral-oil & outdoor sealer guide)",
      "Stamped cleanly with a subtle 'Fragile — Natural Stone' stamp beside the shipping label",
    ],
    whyItWorks:
      "Slate breaks from edge shock, not face pressure. Corrugated corner guards + 3-pass honeycomb eliminates transit breakage without using ugly foam peanuts.",
  },
  {
    id: "small-carry",
    tier: "04 · Linen Pouch & Stay-Flat Mailer",
    title: "Ornaments, Keychains, Tags & Leather Cuffs",
    appliesTo: "Memorial Ornament, Collar-Tag Keychain, Veg-Tan Leather Keychain, Actual Ink Paw Tag, Leather Cuff, Bookmarks",
    boxSpec: "6×9″ Rigid Stay-Flat Kraft Mailer + 4×5″ Unbleached Linen Drawstring Pouch",
    estCost: "$1.65 / order",
    weightRange: "3 – 7 oz (lowest USPS Ground Advantage tier)",
    image: "/images/packaging/pack-ornament-pouch.jpg?v=2",
    layers: [
      "Piece slipped inside a natural unbleached cotton/linen drawstring pouch stamped with a small antique-gold paw",
      "Flat cream cardstock sympathy & care card backing the pouch inside the mailer",
      "Rigid stay-flat chipboard kraft envelope keeps wood ornaments and brass tags from bending in mail sorters",
      "Sealed with a gold paw sticker on the inner flap — clean, plastic-free, and ships for ~$4.20",
    ],
    whyItWorks:
      "Keeps total packaging + postage under $6 so $18–$28 keepsakes stay healthy margin while still feeling handcrafted and gift-ready.",
  },
];


const PACKING_SOP = [
  "Compare finished engraving letter-for-letter & date-for-date against the customer's approved proof.",
  "Confirm matte oil / finish is 100% dry & cured (zero tacky feel or strong odor inside a sealed box).",
  "Wipe glass/acrylic windows lint-free with microfiber; verify brass hook & keyhole hanger hardware are tight.",
  "Wrap piece in acid-free cream tissue — fold seams neatly to the back so the engraving faces up when opened.",
  "Add kraft honeycomb perimeter cushion & corner guards (shake test: zero movement inside the closed box).",
  "Place the quiet care & home-assembly card right on top (never include promotional discount coupons on a memorial order).",
  "Double-check shipping label name & address against the .orders/ folder, then save tracking # in Admin to auto-mark Shipped.",
];

export function AdminPackagingTab() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [tierView, setTierView] = useState<"standard" | "signature">("signature");
  const [zoomImg, setZoomImg] = useState<{ src: string; title: string } | null>(null);

  const doneCount = Object.values(checked).filter(Boolean).length;

  const toggleStep = (i: number) =>
    setChecked((prev) => ({ ...prev, [i]: !prev[i] }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Intro & Packaging Philosophy */}
      <div className="lp-admin-card" style={{ borderLeft: "3px solid var(--yellow)" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                marginBottom: 6,
                fontFamily: "var(--display)",
                fontSize: "0.78rem",
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "var(--yellow)",
              }}
            >
              Schaumburg Workshop · Packaging &amp; Unboxing Standard
            </span>
            <h2 style={{ margin: "0 0 6px", fontSize: "clamp(1.4rem, 2.4vw, 2rem)" }}>
              HOW WE PACKAGE <span style={{ color: "var(--yellow)" }}>EVERY KEEPSAKE</span>
            </h2>
            <p style={{ margin: 0, maxWidth: "74ch", color: "var(--on-bg-soft)", fontSize: "0.92rem" }}>
              When a grieving family opens this box, it should feel calm, quiet, and handcrafted —
              zero noisy plastic bubble wrap, zero sales coupons, and zero risk of transit damage.
              Click any studio mockup below to inspect full size.
            </p>
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className={`lp-admin-tab${tierView === "standard" ? " is-active" : ""}`}
              onClick={() => setTierView("standard")}
            >
              Standard Pack (~$2.80)
            </button>
            <button
              type="button"
              className={`lp-admin-tab${tierView === "signature" ? " is-active" : ""}`}
              onClick={() => setTierView("signature")}
            >
              Signature Heirloom (~$4.15)
            </button>
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            padding: "12px 14px",
            background: "var(--bg)",
            border: "1px solid var(--line)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
          }}
        >
          {tierView === "standard" ? (
            <>
              <div>
                <strong style={{ color: "var(--yellow)", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--display)" }}>
                  Outer Box
                </strong>
                <div style={{ fontSize: "0.86rem", marginTop: 2 }}>
                  Plain kraft corrugated mailer + water-activated paper tape (discreet arrival)
                </div>
              </div>
              <div>
                <strong style={{ color: "var(--yellow)", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--display)" }}>
                  Inner Wrap
                </strong>
                <div style={{ fontSize: "0.86rem", marginTop: 2 }}>
                  Acid-free cream tissue + expandable kraft honeycomb wrap (100% recyclable)
                </div>
              </div>
              <div>
                <strong style={{ color: "var(--yellow)", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--display)" }}>
                  Included Insert
                </strong>
                <div style={{ fontSize: "0.86rem", marginTop: 2 }}>
                  Cream cotton care &amp; clay/fur placement card — zero promo flyers
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <strong style={{ color: "var(--yellow)", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--display)" }}>
                  Presentation Upgrade
                </strong>
                <div style={{ fontSize: "0.86rem", marginTop: 2 }}>
                  Adds charcoal rigid inner box (small keepsakes) or jute twine + antique-gold wax paw seal on tissue
                </div>
              </div>
              <div>
                <strong style={{ color: "var(--yellow)", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--display)" }}>
                  Gift-Ready Unboxing
                </strong>
                <div style={{ fontSize: "0.86rem", marginTop: 2 }}>
                  No price on packing slip; optional handwritten sympathy note for clinic or friend gifts
                </div>
              </div>
              <div>
                <strong style={{ color: "var(--yellow)", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--display)" }}>
                  Margin Impact
                </strong>
                <div style={{ fontSize: "0.86rem", marginTop: 2 }}>
                  +$1.35 over Standard — easily absorbed on $85+ Keepsake Cases or offered as a $7 gift-wrap add-on
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 4 Packaging Kits by Product Family */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))",
          gap: 18,
        }}
      >
        {PACKAGING_KITS.map((kit) => (
          <article
            key={kit.id}
            className="lp-admin-card"
            style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}
          >
            <button
              type="button"
              onClick={() => setZoomImg({ src: kit.image, title: `${kit.tier} — ${kit.title}` })}
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: "16 / 9",
                padding: 0,
                border: 0,
                borderBottom: "1px solid var(--line)",
                background: "#141715",
                cursor: "zoom-in",
                overflow: "hidden",
              }}
              aria-label={`Inspect ${kit.title} packaging photo`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={kit.image}
                alt={kit.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                loading="lazy"
              />
              <span
                style={{
                  position: "absolute",
                  left: 12,
                  bottom: 10,
                  padding: "4px 9px",
                  background: "rgba(31, 35, 33, 0.9)",
                  border: "1px solid rgba(184, 146, 74, 0.5)",
                  fontFamily: "var(--display)",
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--yellow)",
                }}
              >
                {kit.tier}
              </span>
              <span
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: 10,
                  padding: "4px 9px",
                  background: "rgba(31, 35, 33, 0.9)",
                  border: "1px solid var(--line)",
                  fontFamily: "var(--display)",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  fontVariantNumeric: "tabular-nums",
                  color: "var(--on-bg)",
                }}
              >
                {kit.estCost}
              </span>
            </button>

            <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
              <div>
                <h3 style={{ margin: "0 0 4px", fontSize: "1.18rem" }}>{kit.title}</h3>
                <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--on-bg-soft)" }}>
                  <strong style={{ color: "var(--on-bg)" }}>Best for:</strong> {kit.appliesTo}
                </p>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  padding: "10px 12px",
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  fontSize: "0.78rem",
                }}
              >
                <div>
                  <span style={{ display: "block", color: "var(--yellow)", fontFamily: "var(--display)", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", fontSize: "0.7rem" }}>
                    Box / Mailer
                  </span>
                  <span>{kit.boxSpec}</span>
                </div>
                <div>
                  <span style={{ display: "block", color: "var(--yellow)", fontFamily: "var(--display)", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", fontSize: "0.7rem" }}>
                    Typical Ship Weight
                  </span>
                  <span>{kit.weightRange}</span>
                </div>
              </div>

              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  fontSize: "0.84rem",
                  color: "var(--on-bg)",
                  lineHeight: 1.45,
                }}
              >
                {kit.layers.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>

              <p
                style={{
                  margin: "auto 0 0",
                  paddingTop: 10,
                  borderTop: "1px solid var(--line)",
                  fontSize: "0.8rem",
                  color: "var(--on-bg-soft)",
                  fontStyle: "italic",
                }}
              >
                {kit.whyItWorks}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Bottom 2-Column Row: Bench Packing SOP + Quiet Insert Card Preview */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
          gap: 18,
        }}
      >
        {/* Interactive Bench Packing Checklist */}
        <div className="lp-admin-card">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div>
              <h3 style={{ margin: "0 0 2px", fontSize: "1.12rem" }}>
                BENCH PACKING CHECKLIST
              </h3>
              <span style={{ fontSize: "0.8rem", color: "var(--on-bg-soft)" }}>
                {doneCount} of {PACKING_SOP.length} checks complete for current parcel
              </span>
            </div>
            {doneCount > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setChecked({})}
              >
                Reset
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {PACKING_SOP.map((step, idx) => {
              const isDone = !!checked[idx];
              return (
                <label
                  key={step}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    padding: "10px 12px",
                    background: isDone ? "rgba(184, 146, 74, 0.1)" : "var(--bg)",
                    border: `1px solid ${isDone ? "var(--yellow)" : "var(--line)"}`,
                    cursor: "pointer",
                    fontSize: "0.84rem",
                    lineHeight: 1.45,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggleStep(idx)}
                    style={{ marginTop: 3, accentColor: "var(--yellow)", width: 15, height: 15 }}
                  />
                  <span
                    style={{
                      textDecoration: isDone ? "line-through" : "none",
                      opacity: isDone ? 0.68 : 1,
                    }}
                  >
                    <strong style={{ color: "var(--yellow)", marginRight: 6 }}>
                      0{idx + 1}.
                    </strong>
                    {step}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Print-Ready Care & Sympathy Insert Card Preview */}
        <div className="lp-admin-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <h3 style={{ margin: "0 0 2px", fontSize: "1.12rem" }}>
              IN-BOX CARE &amp; SYMPATHY CARD (5×7″)
            </h3>
            <span style={{ fontSize: "0.8rem", color: "var(--on-bg-soft)" }}>
              Printed on warm 120lb cream cotton cardstock — placed face-up on top of the tissue
            </span>
          </div>

          <div
            style={{
              flex: 1,
              padding: "26px 24px",
              background: "#F2E9DA",
              color: "#1F2321",
              border: "1px solid #CBB99B",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ borderBottom: "1px solid rgba(31, 35, 33, 0.16)", paddingBottom: 12 }}>
              <span
                style={{
                  fontFamily: "var(--display)",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#8B6929",
                }}
              >
                Lasting Paws · Schaumburg, Illinois
              </span>
              <h4
                style={{
                  margin: "6px 0 0",
                  fontFamily: "var(--display)",
                  fontSize: "1.45rem",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: "#1F2321",
                }}
              >
                Made by hand, with care for your friend.
              </h4>
            </div>

            <div style={{ fontSize: "0.84rem", lineHeight: 1.6, color: "#343935", display: "flex", flexDirection: "column", gap: 10 }}>
              <p style={{ margin: 0 }}>
                <strong>Placing your keepsakes:</strong> Turn the back clips gently to lift the rear
                panel. Set the clay paw disc into its stepped recess and tuck a small lock of fur
                behind the glass window — no glue required.
              </p>
              <p style={{ margin: 0 }}>
                <strong>Wood &amp; stone care:</strong> Keep solid walnut and maple out of direct
                sunlight and wipe gently with a dry soft cloth. Slate pieces may be refreshed once a
                year with a single drop of mineral oil.
              </p>
              <p style={{ margin: 0 }}>
                <strong>If anything isn&rsquo;t right:</strong> Reply to your proof email anytime
                and we will remake it — no hassle, no questions asked.
              </p>
            </div>

            <div
              style={{
                borderTop: "1px solid rgba(31, 35, 33, 0.16)",
                paddingTop: 10,
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.74rem",
                color: "#6B645A",
              }}
            >
              <span>Hand-engraved in Schaumburg, IL</span>
              <span>hello@lastingpaws.example</span>
            </div>
          </div>
        </div>
      </div>

      {/* Packaging Supply & Unit Cost Table */}
      <div className="lp-admin-card">
        <h3 style={{ margin: "0 0 6px", fontSize: "1.12rem" }}>
          PACKAGING SUPPLY LIST &amp; UNIT COSTS
        </h3>
        <p className="lp-pack-sub">
          Uline model numbers are exact — search the SKU and the page comes straight up. Prices
          checked December 2026. Rows marked <em>quote needed</em> are still estimates.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table className="lp-admin-table lp-pack-bom">
            <thead>
              <tr>
                <th>Supply item</th>
                <th>Supplier / SKU</th>
                <th>Sold as</th>
                <th>Pack price</th>
                <th>Per order</th>
                <th>Used on</th>
              </tr>
            </thead>
            <tbody>
              {SUPPLY_LINES.map((row) => (
                <tr key={row.item} className={row.sourced ? undefined : "is-unsourced"}>
                  <td>
                    <strong>{row.item}</strong>
                    {row.note && <span className="lp-pack-note">{row.note}</span>}
                  </td>
                  <td>
                    {row.supplier}
                    {row.sku && <code className="lp-pack-sku">{row.sku}</code>}
                  </td>
                  <td>{row.pack}</td>
                  <td>
                    {row.packPrice}
                    {!row.sourced && <span className="lp-pack-flag">quote needed</span>}
                  </td>
                  <td className="lp-pack-cost">{row.perOrder}</td>
                  <td>{row.usedIn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="lp-pack-notes">
          {SUPPLY_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>

      {/* What else goes in the box */}
      <div className="lp-admin-card">
        <h3 style={{ margin: "0 0 6px", fontSize: "1.12rem" }}>
          WHAT ELSE GOES IN THE BOX
        </h3>
        <p className="lp-pack-sub">{INSERT_PRINCIPLE}</p>

        <div className="lp-pack-inserts">
          {BOX_INSERTS.map((ins) => (
            <article key={ins.name} className="lp-pack-insert">
              <header>
                <h4>{ins.name}</h4>
                <span>{ins.cost}</span>
              </header>
              <p className="lp-pack-purpose">{ins.purpose}</p>
              {ins.copy && <blockquote>{ins.copy}</blockquote>}
              <p className="lp-pack-why">{ins.why}</p>
            </article>
          ))}
        </div>

        <h4 className="lp-pack-anti-head">What never goes in</h4>
        <ul className="lp-pack-notes">
          {INSERT_ANTIPATTERNS.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>

      {/* Fullscreen Image Zoom Lightbox */}
      {zoomImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomImg.title}
          onClick={() => setZoomImg(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(12, 14, 13, 0.94)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 1280, width: "100%", display: "flex", flexDirection: "column", gap: 10 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontFamily: "var(--display)", fontSize: "1.15rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                {zoomImg.title}
              </strong>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setZoomImg(null)}>
                Close
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoomImg.src}
              alt={zoomImg.title}
              style={{ width: "100%", maxHeight: "82vh", objectFit: "contain", border: "1px solid var(--line)" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

