"use client";

import { useEffect, useState } from "react";
import { OpenOrderButton } from "./OrderModal";
import { PrintListButton } from "./ReserveForm";
import { useLanguage } from "./LanguageProvider";
import s from "./keeping-them-layouts.module.css";

type GuideWindow = "now" | "after" | null;

const LAYOUTS = [
  {
    id: 1,
    name: "Clean Flat Twin Cards",
    desc: "Pure matte charcoal cards with crisp gold/amber top rules and zero background clutter",
  },
  {
    id: 2,
    name: "Left-Rule Editorial Split",
    desc: "Boxless over the woodgrain texture, anchored by strong vertical accent bars",
  },
  {
    id: 3,
    name: "Split Header + Joined Wall",
    desc: "Heading & intro on the left, NOW and AFTER joined cleanly side-by-side on the right",
  },
  {
    id: 4,
    name: "Horizontal Stacked Action Rows",
    desc: "Two wide full-width bands with title left, description middle, and button right",
  },
  {
    id: 5,
    name: "Joined Double Panel + Action Footer",
    desc: "One unified matte frame split down the middle with full-width bottom action bars",
  },
  {
    id: 6,
    name: "Timeline Step Cards",
    desc: "Before / Today header bars make the timing choice clear at a single glance",
  },
  {
    id: 7,
    name: "Minimalist Centered Editorial",
    desc: "Calm centered typography with gold/amber divider rules and balanced breathing room",
  },
  {
    id: 8,
    name: "Elevated Gold vs Quiet Charcoal",
    desc: "Distinct surface contrast between the NOW card and the AFTER card",
  },
  {
    id: 9,
    name: "Numbered Editorial Index",
    desc: "Boxless atelier index rows with hairline dividers and large 01 / 02 numerals",
  },
  {
    id: 10,
    name: "Compact Segmented Bar",
    desc: "Tight horizontal selector strip so the expanded guide stays right in view",
  },
] as const;

const STORAGE_KEY = "lp_keeping_them_layout_v1";

export function KeepingThemGuide() {
  const [choice, setChoice] = useState<GuideWindow>(null);
  const [layoutId, setLayoutId] = useState<number>(1);
  const { t } = useLanguage();

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      if (saved >= 1 && saved <= 10) setLayoutId(saved);
    } catch {}
  }, []);

  const selectLayout = (id: number) => {
    setLayoutId(id);
    try {
      localStorage.setItem(STORAGE_KEY, String(id));
    } catch {}
  };

  const current = LAYOUTS[layoutId - 1] ?? LAYOUTS[0];
  const nowCta = choice === "now" ? t("kt.nowActive") : t("kt.nowCta");
  const afterCta = choice === "after" ? t("kt.afterActive") : t("kt.afterCta");

  return (
    <>
      <section id="keeping-them" className="guide-hero">
        <div className="wrap">
          {/* Live 10-Layout Switcher */}
          <div className={s.switcherBar} role="region" aria-label="Keeping Something of Them layout explorer">
            <div className={s.switcherMeta}>
              <span className={s.switcherBadge}>10 Layouts · No Paws</span>
              <span className={s.switcherTitle}>
                {String(current.id).padStart(2, "0")} &middot; {current.name}
              </span>
              <span className={s.switcherDesc}>{current.desc}</span>
            </div>
            <div className={s.switcherControls}>
              <button
                type="button"
                className={s.navBtn}
                onClick={() => selectLayout(layoutId === 1 ? 10 : layoutId - 1)}
              >
                Prev
              </button>
              {LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={`${s.pillBtn} ${l.id === layoutId ? s.pillBtnActive : ""}`}
                  onClick={() => selectLayout(l.id)}
                  aria-pressed={l.id === layoutId}
                  title={`${String(l.id).padStart(2, "0")} · ${l.name}`}
                >
                  {String(l.id).padStart(2, "0")}
                </button>
              ))}
              <button
                type="button"
                className={s.navBtn}
                onClick={() => selectLayout(layoutId === 10 ? 1 : layoutId + 1)}
              >
                Next
              </button>
            </div>
          </div>

          {/* Standard top header (hidden for layouts 3 & 7 which have their own headers) */}
          {layoutId !== 3 && layoutId !== 7 && (
            <>
              <h2>
                Keeping something <span className="accent-gold">of them</span>
              </h2>
              <p className="lede narrow">{t("kt.lede")}</p>
            </>
          )}

          {/* 01 · Clean Flat Twin Cards */}
          {layoutId === 1 && (
            <div className={s.grid2} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l1Card}${choice === "now" ? ` ${s.l1CardActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <div>
                  <span className={s.kicker}>{t("kt.nowKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.nowTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.nowSub")}
                  </span>
                </div>
                <span className={s.ctaNow}>{nowCta}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l1Card} ${s.l1CardAfter}${
                  choice === "after" ? ` ${s.l1CardAfterActive}` : ""
                }`}
                onClick={() => setChoice("after")}
              >
                <div>
                  <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.afterTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.afterSub")}
                  </span>
                </div>
                <span className={s.ctaAfter}>{afterCta}</span>
              </button>
            </div>
          )}

          {/* 02 · Left-Rule Editorial Split */}
          {layoutId === 2 && (
            <div className={s.l2Grid} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l2Col}${choice === "now" ? ` ${s.l2ColActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <div>
                  <span className={s.kicker}>{t("kt.nowKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.nowTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.nowSub")}
                  </span>
                </div>
                <span className={s.ctaNow}>{nowCta}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l2Col} ${s.l2ColAfter}${
                  choice === "after" ? ` ${s.l2ColActive}` : ""
                }`}
                onClick={() => setChoice("after")}
              >
                <div>
                  <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.afterTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.afterSub")}
                  </span>
                </div>
                <span className={s.ctaAfter}>{afterCta}</span>
              </button>
            </div>
          )}

          {/* 03 · Split Header Left + Joined Wall Right */}
          {layoutId === 3 && (
            <div className={s.l3Wrap}>
              <div>
                <h2 style={{ marginTop: 0 }}>
                  Keeping something <span className="accent-gold">of them</span>
                </h2>
                <p className="lede" style={{ marginBottom: 0 }}>
                  {t("kt.lede")}
                </p>
              </div>
              <div className={s.l3Wall} role="tablist" aria-label="Choose your timing">
                <button
                  type="button"
                  role="tab"
                  aria-selected={choice === "now"}
                  className={`${s.cardReset} ${s.l3Cell}${choice === "now" ? ` ${s.l3CellActive}` : ""}`}
                  onClick={() => setChoice("now")}
                >
                  <div>
                    <span className={s.kicker}>{t("kt.nowKicker")}</span>
                    <strong className={s.title} style={{ display: "block" }}>
                      {t("kt.nowTitle")}
                    </strong>
                    <span className={s.sub} style={{ display: "block" }}>
                      {t("kt.nowSub")}
                    </span>
                  </div>
                  <span className={s.ctaNow}>{nowCta}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={choice === "after"}
                  className={`${s.cardReset} ${s.l3Cell}${choice === "after" ? ` ${s.l3CellActive}` : ""}`}
                  onClick={() => setChoice("after")}
                >
                  <div>
                    <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                    <strong className={s.title} style={{ display: "block" }}>
                      {t("kt.afterTitle")}
                    </strong>
                    <span className={s.sub} style={{ display: "block" }}>
                      {t("kt.afterSub")}
                    </span>
                  </div>
                  <span className={s.ctaAfter}>{afterCta}</span>
                </button>
              </div>
            </div>
          )}

          {/* 04 · Horizontal Stacked Action Rows */}
          {layoutId === 4 && (
            <div className={s.l4Stack} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l4Row}${choice === "now" ? ` ${s.l4RowActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <div>
                  <span className={s.kicker}>{t("kt.nowKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.nowTitle")}
                  </strong>
                </div>
                <span className={s.sub}>{t("kt.nowSub")}</span>
                <span className={s.ctaNow}>{nowCta}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l4Row} ${s.l4RowAfter}${
                  choice === "after" ? ` ${s.l4RowActive}` : ""
                }`}
                onClick={() => setChoice("after")}
              >
                <div>
                  <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.afterTitle")}
                  </strong>
                </div>
                <span className={s.sub}>{t("kt.afterSub")}</span>
                <span className={s.ctaAfter}>{afterCta}</span>
              </button>
            </div>
          )}

          {/* 05 · Joined Double Frame + Full-Width Action Footers */}
          {layoutId === 5 && (
            <div className={s.l5Frame} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l5Cell}${choice === "now" ? ` ${s.l5CellActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <div className={s.l5Body}>
                  <div className={s.l5TopRow}>
                    <span className={s.kicker}>{t("kt.nowKicker")}</span>
                    <span className={s.l5Idx}>01</span>
                  </div>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.nowTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.nowSub")}
                  </span>
                </div>
                <span className={s.l5Foot}>{nowCta}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l5Cell} ${s.l5CellAfter}${
                  choice === "after" ? ` ${s.l5CellAfterActive}` : ""
                }`}
                onClick={() => setChoice("after")}
              >
                <div className={s.l5Body}>
                  <div className={s.l5TopRow}>
                    <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                    <span className={s.l5Idx}>02</span>
                  </div>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.afterTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.afterSub")}
                  </span>
                </div>
                <span className={`${s.l5Foot} ${s.l5FootAfter}`}>{afterCta}</span>
              </button>
            </div>
          )}

          {/* 06 · Timeline Step Cards */}
          {layoutId === 6 && (
            <div className={s.l6Timeline} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l6Card}${choice === "now" ? ` ${s.l6CardActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <div className={s.l6StepBar}>
                  <span className={s.l6Dot} aria-hidden="true" />
                  <span>{t("kt.nowKicker")}</span>
                </div>
                <div className={s.l6Inner}>
                  <strong className={s.title} style={{ display: "block", marginTop: 0 }}>
                    {t("kt.nowTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.nowSub")}
                  </span>
                  <span className={s.ctaNow}>{nowCta}</span>
                </div>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l6Card}${choice === "after" ? ` ${s.l6CardActive}` : ""}`}
                onClick={() => setChoice("after")}
              >
                <div className={s.l6StepBar} style={{ color: "var(--mint, #B87A14)" }}>
                  <span className={`${s.l6Dot} ${s.l6DotAfter}`} aria-hidden="true" />
                  <span>{t("kt.afterKicker")}</span>
                </div>
                <div className={s.l6Inner}>
                  <strong className={s.title} style={{ display: "block", marginTop: 0 }}>
                    {t("kt.afterTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.afterSub")}
                  </span>
                  <span className={s.ctaAfter}>{afterCta}</span>
                </div>
              </button>
            </div>
          )}

          {/* 07 · Minimalist Centered Editorial */}
          {layoutId === 7 && (
            <>
              <div className={s.l7Head}>
                <h2>
                  Keeping something <span className="accent-gold">of them</span>
                </h2>
                <p className="lede">{t("kt.lede")}</p>
              </div>
              <div className={s.l7Grid} role="tablist" aria-label="Choose your timing">
                <button
                  type="button"
                  role="tab"
                  aria-selected={choice === "now"}
                  className={`${s.cardReset} ${s.l7Card}${choice === "now" ? ` ${s.l7CardActive}` : ""}`}
                  onClick={() => setChoice("now")}
                >
                  <span className={s.kicker}>{t("kt.nowKicker")}</span>
                  <strong className={s.title} style={{ display: "block", marginBottom: 0 }}>
                    {t("kt.nowTitle")}
                  </strong>
                  <span className={s.l7Rule} aria-hidden="true" />
                  <span className={s.sub}>{t("kt.nowSub")}</span>
                  <span className={s.ctaNow}>{nowCta}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={choice === "after"}
                  className={`${s.cardReset} ${s.l7Card}${choice === "after" ? ` ${s.l7CardActive}` : ""}`}
                  onClick={() => setChoice("after")}
                >
                  <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                  <strong className={s.title} style={{ display: "block", marginBottom: 0 }}>
                    {t("kt.afterTitle")}
                  </strong>
                  <span className={`${s.l7Rule} ${s.l7RuleAfter}`} aria-hidden="true" />
                  <span className={s.sub}>{t("kt.afterSub")}</span>
                  <span className={s.ctaAfter}>{afterCta}</span>
                </button>
              </div>
            </>
          )}

          {/* 08 · Elevated Gold vs Quiet Outlined Charcoal */}
          {layoutId === 8 && (
            <div className={s.grid2} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l8Now}${choice === "now" ? ` ${s.l8NowActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <div>
                  <span className={s.kickerMarker}>{t("kt.nowKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.nowTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.nowSub")}
                  </span>
                </div>
                <span className={s.ctaNow}>{nowCta}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l8After}${choice === "after" ? ` ${s.l8AfterActive}` : ""}`}
                onClick={() => setChoice("after")}
              >
                <div>
                  <span className={`${s.kickerMarker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.afterTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.afterSub")}
                  </span>
                </div>
                <span className={s.ctaOutline} style={{ borderColor: "var(--mint, #B87A14)", color: "var(--mint, #B87A14)" }}>
                  {afterCta}
                </span>
              </button>
            </div>
          )}

          {/* 09 · Numbered Editorial Index Rows */}
          {layoutId === 9 && (
            <div className={s.l9List} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l9Row}${choice === "now" ? ` ${s.l9RowActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <span className={s.l9Num} aria-hidden="true">
                  01
                </span>
                <div>
                  <span className={s.kicker}>{t("kt.nowKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.nowTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.nowSub")}
                  </span>
                </div>
                <span className={s.ctaNow}>{nowCta}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l9Row}${choice === "after" ? ` ${s.l9RowActive}` : ""}`}
                onClick={() => setChoice("after")}
              >
                <span className={`${s.l9Num} ${s.l9NumAfter}`} aria-hidden="true">
                  02
                </span>
                <div>
                  <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                  <strong className={s.title} style={{ display: "block" }}>
                    {t("kt.afterTitle")}
                  </strong>
                  <span className={s.sub} style={{ display: "block" }}>
                    {t("kt.afterSub")}
                  </span>
                </div>
                <span className={s.ctaAfter}>{afterCta}</span>
              </button>
            </div>
          )}

          {/* 10 · Compact Segmented Control Bar */}
          {layoutId === 10 && (
            <div className={s.l10Bar} role="tablist" aria-label="Choose your timing">
              <button
                type="button"
                role="tab"
                aria-selected={choice === "now"}
                className={`${s.cardReset} ${s.l10Seg}${choice === "now" ? ` ${s.l10SegActive}` : ""}`}
                onClick={() => setChoice("now")}
              >
                <div className={s.l10Left}>
                  <div className={s.l10TitleRow}>
                    <strong className={s.l10Title}>{t("kt.nowTitle")}</strong>
                    <span className={s.kicker}>{t("kt.nowKicker")}</span>
                  </div>
                  <span className={s.l10Sub}>{t("kt.nowSub")}</span>
                </div>
                <span className={s.l10Pill}>{nowCta}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={choice === "after"}
                className={`${s.cardReset} ${s.l10Seg} ${s.l10SegAfter}${
                  choice === "after" ? ` ${s.l10SegAfterActive}` : ""
                }`}
                onClick={() => setChoice("after")}
              >
                <div className={s.l10Left}>
                  <div className={s.l10TitleRow}>
                    <strong className={s.l10Title}>{t("kt.afterTitle")}</strong>
                    <span className={`${s.kicker} ${s.kickerAfter}`}>{t("kt.afterKicker")}</span>
                  </div>
                  <span className={s.l10Sub}>{t("kt.afterSub")}</span>
                </div>
                <span className={`${s.l10Pill} ${s.l10PillAfter}`}>{afterCta}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* NOW PANEL: While they're still here */}
      {choice === "now" && (
        <section id="before" className="kt-panel">
          <div className="wrap">
            <div className="kt-panel-head">
              <div>
                <h2>Take 2 minutes for these photos &amp; keepsakes</h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setChoice("after")}
              >
                Switch to After
              </button>
            </div>

            <div className="time-callout">
              <strong>You don&rsquo;t have to do all of this.</strong> Pick the two or three that
              matter most to you and let the rest go. A photo of them alive — looking at you in
              daylight — is worth more than anything done afterwards.
            </div>

            <h3 style={{ marginTop: 28, marginBottom: 16 }}>5 quick photographs worth having</h3>
            <ol className="shots">
              <li>
                <h3>Their face, in daylight</h3>
                <p>
                  Near a window or outside, at their eye level. Fill the frame with their head so
                  their eyes are clear and in focus.
                </p>
              </li>
              <li>
                <h3>The paw pads</h3>
                <p>
                  Spread the toes slightly and photograph straight down from above against a plain
                  towel — no shadow across the pads.
                </p>
              </li>
              <li>
                <h3>The nose, close up</h3>
                <p>
                  Straight on, as close as your phone will focus. Their nose texture is unique like
                  a fingerprint and engraves beautifully.
                </p>
              </li>
              <li>
                <h3>Their favorite spot</h3>
                <p>
                  The sunny patch on the floor, the corner of the couch, by the front door. In a
                  year this will mean more than you think.
                </p>
              </li>
              <li>
                <h3>The two of you together</h3>
                <p>
                  Ask someone to snap it or hold the phone out. Almost everyone has thousands of
                  photos of their pet and almost none with both of you.
                </p>
              </li>
              <li>
                <h3>A 20-second video with sound</h3>
                <p>
                  Say their name so they look up. The sound is what people miss most — collar tags
                  clinking, nails on the floor, their sigh.
                </p>
              </li>
            </ol>

            <h3 style={{ marginTop: 38, marginBottom: 16 }}>4 simple things before the appointment</h3>
            <ul className="asks">
              <li>
                <strong>Cut a lock of fur now</strong>
                <span>
                  Much easier while they&rsquo;re relaxed — from behind an ear, chest ruff, or tail.
                  Pencil-thick is plenty.
                </span>
              </li>
              <li>
                <strong>Photograph their collar &amp; tags</strong>
                <span>
                  Snap the worn buckle and old tag before it comes off so it can always be matched.
                </span>
              </li>
              <li>
                <strong>Ask the clinic what prints they offer</strong>
                <span>
                  Most clinics keep clay paw kits (and sometimes ink/nose prints) — say yes at the
                  time, since it can&rsquo;t be done later.
                </span>
              </li>
              <li>
                <strong>Bring their blanket or toy</strong>
                <span>
                  Most clinics welcome familiar bedding from home, and it makes the room calmer.
                </span>
              </li>
            </ul>

            <div className="btn-row" style={{ marginTop: 30 }}>
              <PrintListButton />
              <OpenOrderButton>Start your keepsake</OpenOrderButton>
            </div>
          </div>
        </section>
      )}

      {/* AFTER PANEL: Today or afterwards */}
      {choice === "after" && (
        <section id="now" className="kt-panel">
          <div className="wrap">
            <div className="kt-panel-head">
              <div>
                <h2>What can still be done right now</h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setChoice("now")}
              >
                Switch to Now
              </button>
            </div>

            <div className="time-callout">
              <strong>If you&rsquo;re still at the clinic or they&rsquo;re still with you:</strong>{" "}
              these three phone photos take under two minutes and cost nothing.
            </div>

            <ol className="shots">
              <li>
                <h3>A paw pad, straight from above</h3>
                <p>
                  Hold the paw flat against a plain towel in bright light. That one phone photo
                  is all we need to engrave their real paw — no ink or clay.
                </p>
              </li>
              <li>
                <h3>The nose, close up</h3>
                <p>Straight on, as close as your camera can focus cleanly.</p>
              </li>
              <li>
                <h3>Ask for a lock of fur &amp; clay print</h3>
                <p>
                  Ask the clinic staff before leaving — they gladly do both, and ask for extra fur
                  if family members might want some later.
                </p>
              </li>
              <li>
                <h3>Ask for a quiet moment alone</h3>
                <p>
                  If you want a few unhurried minutes in the room, just ask. The answer is almost
                  always yes.
                </p>
              </li>
            </ol>

            <div className="guide-block" style={{ marginTop: 28 }}>
              <h3>Already home — or too late for prints?</h3>
              <p>
                That is okay, and it is not a failure. An everyday photo of them alive and happy
                is enough for anything we make — and often engraves better than anything taken on a hard day.
              </p>
            </div>

            <div className="btn-row" style={{ marginTop: 30 }}>
              <PrintListButton />
              <OpenOrderButton>Start your keepsake</OpenOrderButton>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
