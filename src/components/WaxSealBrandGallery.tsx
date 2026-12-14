"use client";

import { useState } from "react";
import {
  OFFICIAL_WAX_SEAL_ID,
  WAX_SEAL_OPTIONS,
  buildWaxSealSvg,
  type WaxSealOption,
} from "@/data/wax-seals";
import styles from "./wax-seal-brand-gallery.module.css";

type SealViewMode = "both" | "wax" | "die" | "photo";
type SealPrintMm = 25 | 30 | 35;

export function WaxSealBrandGallery() {
  const [viewMode, setViewMode] = useState<SealViewMode>("both");
  const [printMm, setPrintMm] = useState<SealPrintMm>(30);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [printOnlyId, setPrintOnlyId] = useState<string | null>(null);

  const downloadSvg = (seal: WaxSealOption, mode: "wax" | "die") => {
    const svg = buildWaxSealSvg(seal, mode, printMm);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lasting-paws-seal-${seal.num}-${seal.id}-${mode}-${printMm}mm.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const copySvg = async (seal: WaxSealOption, mode: "wax" | "die") => {
    const svg = buildWaxSealSvg(seal, mode, printMm);
    try {
      await navigator.clipboard.writeText(svg);
      setCopiedId(`${seal.id}-${mode}`);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  };

  const triggerPrint = (onlyId: string | null) => {
    setPrintOnlyId(onlyId);
    document.body.classList.add("lp-printing-wax-seals");
    const cleanup = () => {
      document.body.classList.remove("lp-printing-wax-seals");
      setPrintOnlyId(null);
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 600);
    }, 80);
  };

  const visibleForPrint = printOnlyId
    ? WAX_SEAL_OPTIONS.filter((s) => s.id === printOnlyId)
    : WAX_SEAL_OPTIONS;

  return (
    <section id="wax-seals" className={styles.section}>
      <div className="wrap">
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>
              Brand Identity · Official Packaging &amp; Brass Stamp Crests
            </span>
            <h2 className={styles.heading}>
              10 Wax Seal Stamp Designs <span className="accent-gold">(HD + Vector SVG)</span>
            </h2>
            <p className={styles.lede}>
              Ten Lasting Paws antique-gold wax seal options paired with pure, resolution-independent
              vector SVGs in exact millimeter print scale. Download the full-color antique gold SVG
              for packaging &amp; stickers, or the 1-color black Brass Die SVG for CNC brass stamp
              makers and LightBurn / Ray5 laser engraving.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => triggerPrint(null)}
            >
              Print 1:1 Sheet ({printMm}mm)
            </button>
          </div>
        </div>

        {/* Sticky Toolbar */}
        <div className={styles.toolbar}>
          <div className={styles.toolGroup}>
            <span className={styles.toolLabel}>View</span>
            <div className={styles.chipRow} role="group" aria-label="Wax seal preview mode">
              {(
                [
                  { id: "both", label: "HD Photo + SVG" },
                  { id: "wax", label: "Gold Vector SVG" },
                  { id: "die", label: "Brass Die (B&W SVG)" },
                  { id: "photo", label: "Nano Banana HD" },
                ] as { id: SealViewMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={viewMode === m.id}
                  className={`${styles.chip}${viewMode === m.id ? ` ${styles.chipActive}` : ""}`}
                  onClick={() => setViewMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.toolGroup}>
            <span className={styles.toolLabel}>Stamp Die Size</span>
            <div className={styles.chipRow} role="group" aria-label="Physical print stamp diameter">
              {([25, 30, 35] as SealPrintMm[]).map((mm) => (
                <button
                  key={mm}
                  type="button"
                  aria-pressed={printMm === mm}
                  className={`${styles.chip}${printMm === mm ? ` ${styles.chipActive}` : ""}`}
                  onClick={() => setPrintMm(mm)}
                >
                  {mm}mm {mm === 30 ? "(Std)" : ""}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive 10-Seal Grid */}
        <div className={styles.grid}>
          {WAX_SEAL_OPTIONS.map((seal) => {
            const waxMarkup = buildWaxSealSvg(seal, "wax", printMm);
            const dieMarkup = buildWaxSealSvg(seal, "die", printMm);
            const isOfficial = seal.id === OFFICIAL_WAX_SEAL_ID;

            return (
              <article
                key={seal.id}
                className={`${styles.card}${isOfficial ? ` ${styles.cardOfficial}` : ""}`}
              >
                <div className={styles.cardHead}>
                  <div className={styles.cardTitleWrap}>
                    <span className={styles.num}>{seal.num}</span>
                    <div>
                      <div className={styles.cardTitleRow}>
                        <h3 className={styles.cardTitle}>{seal.name}</h3>
                        {isOfficial && (
                          <span className={styles.officialBadge}>Official Brand Seal</span>
                        )}
                      </div>
                      <span className={styles.cardSub}>{seal.subtitle}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.printOneBtn}
                    onClick={() => triggerPrint(seal.id)}
                  >
                    Print {printMm}mm
                  </button>
                </div>

                {/* Visual Showcase */}
                <div
                  className={`${styles.stage}${viewMode === "both" ? ` ${styles.stageSplit}` : ""}`}
                >
                  {(viewMode === "both" || viewMode === "photo") && (
                    <div className={styles.panePhoto}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={seal.photoSrc}
                        alt={`Lasting Paws ${seal.name} antique gold wax seal macro photo`}
                        className={styles.photoImg}
                        loading="lazy"
                      />
                      <span className={styles.paneTag}>Nano Banana HD</span>
                    </div>
                  )}

                  {(viewMode === "both" || viewMode === "wax") && (
                    <div className={styles.paneSvgWax}>
                      <div
                        className={styles.svgBox}
                        dangerouslySetInnerHTML={{ __html: waxMarkup }}
                      />
                      <span className={styles.paneTag}>Vector SVG · {printMm}mm</span>
                    </div>
                  )}

                  {viewMode === "die" && (
                    <div className={styles.paneSvgDie}>
                      <div
                        className={styles.svgBox}
                        dangerouslySetInnerHTML={{ __html: dieMarkup }}
                      />
                      <span className={styles.paneTagDie}>Brass Die / Ray5 Laser SVG</span>
                    </div>
                  )}
                </div>

                <p className={styles.bestFor}>{seal.bestFor}</p>

                {/* Download & Copy Action Bar */}
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.primaryAction}
                    onClick={() => downloadSvg(seal, "wax")}
                  >
                    Download Gold SVG
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryAction}
                    onClick={() => downloadSvg(seal, "die")}
                  >
                    Brass Die SVG
                  </button>
                  <button
                    type="button"
                    className={styles.ghostAction}
                    onClick={() => copySvg(seal, viewMode === "die" ? "die" : "wax")}
                  >
                    {copiedId?.startsWith(seal.id) ? "Copied!" : "Copy SVG"}
                  </button>
                  <a
                    href={seal.photoSrc}
                    download={`lasting-paws-seal-${seal.num}-hd.jpg`}
                    className={styles.ghostAction}
                  >
                    HD JPG
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Dedicated 1:1 True-Millimeter White-Paper Print Sheet (visible only when printing) */}
      <div className={styles.printSheet} aria-hidden="true">
        <div className={styles.printSheetHead}>
          <div>
            <strong>LASTING PAWS · OFFICIAL WAX SEAL &amp; BRASS DIE PROOF SHEET</strong>
            <span>
              Print at 100% Scale (Actual Size — Do Not Fit to Page) · Diameter: {printMm}mm
            </span>
          </div>
          <div className={styles.printScaleCheck}>
            <span style={{ width: `${printMm}mm` }} className={styles.printRulerBar} />
            <span>{printMm}mm scale check</span>
          </div>
        </div>

        <div className={styles.printGrid}>
          {visibleForPrint.map((seal) => (
            <div key={seal.id} className={styles.printItem}>
              <div className={styles.printPair}>
                <div
                  className={styles.printSwatch}
                  style={{ width: `${printMm}mm`, height: `${printMm}mm` }}
                  dangerouslySetInnerHTML={{
                    __html: buildWaxSealSvg(seal, "wax", printMm),
                  }}
                />
                <div
                  className={styles.printSwatch}
                  style={{ width: `${printMm}mm`, height: `${printMm}mm` }}
                  dangerouslySetInnerHTML={{
                    __html: buildWaxSealSvg(seal, "die", printMm),
                  }}
                />
              </div>
              <div className={styles.printLabel}>
                <strong>
                  {seal.num} · {seal.name}
                </strong>
                <span>{printMm}mm Gold Seal + 1-Color Brass Die</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
