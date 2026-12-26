"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_EMAIL_PALETTE,
  getAllSampleEmails,
  type EmailPalette,
  type EmailTemplateId,
  type RenderedEmail,
} from "@/lib/emails/templates";
import type { PublicSettings } from "@/lib/publicSettings";

function readLivePalette(): EmailPalette {
  if (typeof window === "undefined") return DEFAULT_EMAIL_PALETTE;
  const cs = getComputedStyle(document.documentElement);
  const pick = (v: string, fallback: string) => cs.getPropertyValue(v).trim() || fallback;
  return {
    bg: pick("--bg", DEFAULT_EMAIL_PALETTE.bg),
    surface: pick("--surface", DEFAULT_EMAIL_PALETTE.surface),
    line: pick("--line", DEFAULT_EMAIL_PALETTE.line),
    cream: pick("--on-bg", DEFAULT_EMAIL_PALETTE.cream),
    soft: pick("--on-bg-soft", DEFAULT_EMAIL_PALETTE.soft),
    gold: pick("--yellow", DEFAULT_EMAIL_PALETTE.gold),
    sage: pick("--mint", DEFAULT_EMAIL_PALETTE.sage),
    inkOnGold: pick("--btn-ink", DEFAULT_EMAIL_PALETTE.inkOnGold),
  };
}

export function EmailPreviewStudio({
  emails: initialEmails,
  settings,
  embedded = false,
  selectedId: controlledId,
  onSelectId,
}: {
  emails: RenderedEmail[];
  /** Whose deposit and delivery times the samples state. */
  settings: PublicSettings;
  embedded?: boolean;
  selectedId?: EmailTemplateId;
  onSelectId?: (id: EmailTemplateId) => void;
}) {
  const [internalId, setInternalId] = useState<EmailTemplateId>(
    initialEmails[0]?.id ?? "order-confirmation",
  );
  const selectedId = controlledId ?? internalId;
  const setSelectedId = (id: EmailTemplateId) => {
    setInternalId(id);
    onSelectId?.(id);
  };
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [viewMode, setViewMode] = useState<"preview" | "html" | "text">("preview");
  const [copied, setCopied] = useState(false);
  const [palette, setPalette] = useState<EmailPalette>(DEFAULT_EMAIL_PALETTE);
  const [assetBase, setAssetBase] = useState<string>("");

  useEffect(() => {
    setAssetBase(window.location.origin);
    setPalette(readLivePalette());

    const observer = new MutationObserver(() => {
      setPalette(readLivePalette());
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    return () => observer.disconnect();
  }, []);

  const emails = useMemo(
    () => (assetBase ? getAllSampleEmails({ palette, assetBase, settings }) : initialEmails),
    [palette, assetBase, initialEmails, settings],
  );

  const active = emails.find((e) => e.id === selectedId) ?? emails[0];

  const handleCopy = () => {
    const payload = viewMode === "text" ? active.text : active.html;
    navigator.clipboard?.writeText(payload).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const content = (
    <>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 20,
            flexWrap: "wrap",
            marginBottom: 24,
          }}
        >
          <div>
            {embedded ? (
              <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 6 }}>
                Lifecycle <span className="accent-gold">Emails ({emails.length})</span>
              </h2>
            ) : (
              <h1 style={{ fontSize: "clamp(2.4rem, 4.6vw, 3.8rem)", marginBottom: 8 }}>
                Lifecycle <span className="accent-gold">Emails ({emails.length})</span>
              </h1>
            )}
            <p className="lede" style={{ margin: 0, maxWidth: 680 }}>
              All {emails.length} Lasting Paws HTML &amp; plain-text templates synced to your live
              palette — covering checkout, deposits, files, proofs, FTC delay notices, shipping,
              pickup, refunds, and CAN-SPAM commercial follow-ups.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className={`btn btn-sm ${viewport === "desktop" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => {
                setViewMode("preview");
                setViewport("desktop");
              }}
            >
              Desktop
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewport === "mobile" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => {
                setViewMode("preview");
                setViewport("mobile");
              }}
            >
              Mobile
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === "preview" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setViewMode("preview")}
            >
              Styled Template
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === "html" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setViewMode("html")}
            >
              HTML Source
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === "text" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setViewMode("text")}
            >
              Plain Text Fallback
            </button>
            <button type="button" className="btn btn-sm notfound-btn-outline" onClick={handleCopy}>
              {copied ? "Copied ✓" : "Copy HTML"}
            </button>
          </div>
        </div>

        {/* All 18 Email Template Tabs */}
        <div className="email-tabs-grid" role="tablist" aria-label="Email templates">
          {emails.map((item, idx) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`email-tab-card${isSelected ? " is-active" : ""}`}
                onClick={() => {
                  setSelectedId(item.id);
                  setViewMode("preview");
                }}
              >
                <span className="email-tab-num">{String(idx + 1).padStart(2, "0")}</span>
                <span className="email-tab-copy">
                  <strong>{item.name}</strong>
                  <small>{item.trigger}</small>
                </span>
              </button>
            );
          })}
        </div>

        {/* Inbox Envelope Metadata + Live Render */}
        <div className="email-stage">
          <div className="email-envelope">
            <div>
              <span>Subject</span>
              <strong>{active.subject}</strong>
            </div>
            <div>
              <span>From</span>
              <code>{active.from}</code>
            </div>
            <div>
              <span>To</span>
              <code>{active.to}</code>
            </div>
            <div>
              <span>Preheader</span>
              <small>{active.preheader}</small>
            </div>
          </div>

          <div className="email-canvas">
            {viewMode === "preview" ? (
              <iframe
                key={`${active.id}-${viewport}-${palette.bg}-${palette.gold}`}
                title={`${active.name} email preview`}
                srcDoc={active.html}
                className="email-iframe"
                style={{
                  width: viewport === "mobile" ? 400 : "100%",
                  maxWidth: viewport === "mobile" ? 400 : 720,
                  height:
                    active.id === "order-confirmation"
                      ? 1060
                      : active.id === "delivery-confirmation" || active.id === "welcome-signup"
                      ? 980
                      : 760,
                }}
              />
            ) : (
              <pre className="email-code-box">
                {viewMode === "text" ? active.text : active.html}
              </pre>
            )}
          </div>
        </div>
    </>
  );

  if (embedded) {
    return <div>{content}</div>;
  }

  return (
    <section style={{ paddingTop: 16, paddingBottom: 72 }}>
      <div className="wrap">{content}</div>
    </section>
  );
}
