"use client";

import { useState } from "react";
import { OpenOrderButton } from "./OrderModal";
import { PrintListButton } from "./ReserveForm";
import { useLanguage } from "./LanguageProvider";

type GuideWindow = "now" | "after" | null;

export function KeepingThemGuide() {
  const [choice, setChoice] = useState<GuideWindow>(null);
  const { t } = useLanguage();

  return (
    <>
      <section id="keeping-them" className="guide-hero">
        <div className="wrap">
          <h2>
            Keeping something <span className="accent-gold">of them</span>
          </h2>
          <p className="lede narrow">{t("kt.lede")}</p>

          {/* Super-simple 2-button chooser: NOW or AFTER */}
          <div className="kt-choice-grid" role="tablist" aria-label="Choose your timing">
            <button
              type="button"
              role="tab"
              aria-selected={choice === "now"}
              className={`kt-choice-btn kt-btn-now${choice === "now" ? " is-active" : ""}`}
              onClick={() => setChoice("now")}
            >
              <span className="kt-card-paws" aria-hidden="true">
                <span className="kt-card-paws-fill">
                  <span className="kt-card-paws-core" />
                </span>
              </span>
              <span className="kt-choice-kicker">{t("kt.nowKicker")}</span>
              <strong className="kt-choice-title">{t("kt.nowTitle")}</strong>
              <span className="kt-choice-sub">{t("kt.nowSub")}</span>
              <span className="kt-choice-cta">
                {choice === "now" ? t("kt.nowActive") : t("kt.nowCta")}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={choice === "after"}
              className={`kt-choice-btn kt-btn-after${choice === "after" ? " is-active" : ""}`}
              onClick={() => setChoice("after")}
            >
              <span className="kt-card-paws" aria-hidden="true">
                <span className="kt-card-paws-fill">
                  <span className="kt-card-paws-core" />
                </span>
              </span>
              <span className="kt-choice-kicker">{t("kt.afterKicker")}</span>
              <strong className="kt-choice-title">{t("kt.afterTitle")}</strong>
              <span className="kt-choice-sub">{t("kt.afterSub")}</span>
              <span className="kt-choice-cta">
                {choice === "after" ? t("kt.afterActive") : t("kt.afterCta")}
              </span>
            </button>
          </div>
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
