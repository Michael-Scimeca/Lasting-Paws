"use client";

import { useCallback, useMemo, useState } from "react";
import {
  PRINT_SHEET_PRESETS,
  PRINT_WRAP_PAPERS,
  type PrintSheetPreset,
  type PrintWrapCategory,
  type PrintWrapPaperDesign,
} from "@/data/print-wrap-papers";
import styles from "./admin-wrapping-paper.module.css";

type CategoryFilter = "all" | PrintWrapCategory;

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: `All (${PRINT_WRAP_PAPERS.length})` },
  {
    id: "dogs",
    label: `Dogs (${PRINT_WRAP_PAPERS.filter((p) => p.category === "dogs").length})`,
  },
  {
    id: "cats",
    label: `Cats (${PRINT_WRAP_PAPERS.filter((p) => p.category === "cats").length})`,
  },
  {
    id: "other-pets",
    label: `Horses, Birds & Small Pets (${
      PRINT_WRAP_PAPERS.filter((p) => p.category === "other-pets").length
    })`,
  },
  {
    id: "universal",
    label: `Universal / All Animals (${
      PRINT_WRAP_PAPERS.filter((p) => p.category === "universal").length
    })`,
  },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

/**
 * Generates a print-ready tiled PNG at the exact chosen sheet size & DPI,
 * optionally including 0.125" bleed and press crop marks on all four corners.
 */
async function buildPrintReadySheetBlob(
  design: PrintWrapPaperDesign,
  preset: PrintSheetPreset,
  tileInches: number,
  includeCropMarks: boolean
): Promise<Blob> {
  const img = await loadImage(design.image);
  const dpi = preset.dpi;
  const bleedIn = includeCropMarks ? 0.125 : 0;
  const markMarginIn = includeCropMarks ? 0.25 : 0;

  const trimW = Math.round(preset.widthIn * dpi);
  const trimH = Math.round(preset.heightIn * dpi);
  const bleedPx = Math.round(bleedIn * dpi);
  const marginPx = Math.round(markMarginIn * dpi);

  const canvasW = trimW + (bleedPx + marginPx) * 2;
  const canvasH = trimH + (bleedPx + marginPx) * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");

  // White paper margin outside bleed if crop marks are enabled
  if (includeCropMarks) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  // Tile seamless Nano Banana pattern at exact physical repeat size (tileInches * dpi)
  const tilePx = Math.max(64, Math.round(tileInches * dpi));
  const artX = marginPx;
  const artY = marginPx;
  const artW = trimW + bleedPx * 2;
  const artH = trimH + bleedPx * 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(artX, artY, artW, artH);
  ctx.clip();
  ctx.fillStyle = design.baseColor;
  ctx.fillRect(artX, artY, artW, artH);

  // Use mirrored-edge tiling option? Standard repeat preserves crisp upright paws/motifs
  for (let y = artY; y < artY + artH; y += tilePx) {
    for (let x = artX; x < artX + artW; x += tilePx) {
      ctx.drawImage(img, x, y, tilePx, tilePx);
    }
  }
  ctx.restore();

  // Draw crisp press crop marks & job slug outside the trim box
  if (includeCropMarks) {
    const left = marginPx + bleedPx;
    const top = marginPx + bleedPx;
    const right = left + trimW;
    const bottom = top + trimH;
    const markLen = Math.round(0.18 * dpi);
    const gap = Math.round(0.05 * dpi);

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = Math.max(1, Math.round(dpi / 150));

    const drawMark = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    // Top-left
    drawMark(left - gap - markLen, top, left - gap, top);
    drawMark(left, top - gap - markLen, left, top - gap);
    // Top-right
    drawMark(right + gap, top, right + gap + markLen, top);
    drawMark(right, top - gap - markLen, right, top - gap);
    // Bottom-left
    drawMark(left - gap - markLen, bottom, left - gap, bottom);
    drawMark(left, bottom + gap, left, bottom + gap + markLen);
    // Bottom-right
    drawMark(right + gap, bottom, right + gap + markLen, bottom);
    drawMark(right, bottom + gap, right, bottom + gap + markLen);

    // Subtle press slug along bottom margin
    ctx.fillStyle = "#333333";
    ctx.font = `600 ${Math.max(11, Math.round(dpi * 0.085))}px sans-serif`;
    ctx.fillText(
      `LASTING PAWS · WRAP #${design.num} ${design.name.toUpperCase()} (${design.animalTag.toUpperCase()}) · TRIM ${preset.widthIn}"×${preset.heightIn}" + 0.125" BLEED · ${dpi} DPI · TILE ${tileInches}"`,
      left,
      bottom + gap + Math.round(0.15 * dpi)
    );
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("PNG export failed"));
      },
      "image/png",
      1
    );
  });
}

export function AdminWrappingPaperClient() {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [sheetId, setSheetId] = useState<string>(PRINT_SHEET_PRESETS[0].id);
  const [tileIn, setTileIn] = useState<number>(6);
  const [includeCropMarks, setIncludeCropMarks] = useState<boolean>(true);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [inspectDesign, setInspectDesign] = useState<PrintWrapPaperDesign | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeSheet = useMemo(
    () => PRINT_SHEET_PRESETS.find((s) => s.id === sheetId) ?? PRINT_SHEET_PRESETS[0],
    [sheetId]
  );

  const visibleDesigns = useMemo(() => {
    if (filter === "all") return PRINT_WRAP_PAPERS;
    return PRINT_WRAP_PAPERS.filter((d) => d.category === filter);
  }, [filter]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const handleExportPrintSheet = useCallback(
    async (design: PrintWrapPaperDesign) => {
      setExportingId(design.id);
      try {
        const blob = await buildPrintReadySheetBlob(
          design,
          activeSheet,
          tileIn,
          includeCropMarks
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `lasting-paws-wrap-${design.num}-${design.id}-${activeSheet.id}-${activeSheet.dpi}dpi.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        showToast(
          `Exported #${design.num} (${activeSheet.widthIn}″×${activeSheet.heightIn}″ @ ${activeSheet.dpi} DPI)`
        );
      } catch (err) {
        console.error(err);
        showToast("Could not export sheet — try refreshing and retrying");
      } finally {
        setExportingId(null);
      }
    },
    [activeSheet, includeCropMarks, showToast, tileIn]
  );

  const handleDirectPrint = useCallback(
    (design: PrintWrapPaperDesign) => {
      const win = window.open("", "_blank", "width=960,height=760");
      if (!win) {
        showToast("Allow pop-ups to open the print-ready sheet window");
        return;
      }
      const wIn = activeSheet.widthIn;
      const hIn = activeSheet.heightIn;
      const absImgUrl = `${window.location.origin}${design.image}`;
      win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Lasting Paws — Wrap #${design.num} ${design.name} (${wIn}x${hIn} in)</title>
  <style>
    @page { size: ${wIn}in ${hIn}in; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: ${design.baseColor};
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .sheet {
      width: ${wIn}in;
      height: ${hIn}in;
      background-color: ${design.baseColor};
      background-image: url("${absImgUrl}");
      background-repeat: repeat;
      background-size: ${tileIn}in ${tileIn}in;
      background-position: top left;
    }
    @media screen {
      body { background: #141715; padding: 24px; display: grid; place-items: center; }
      .sheet { box-shadow: 0 18px 48px rgba(0,0,0,0.6); }
    }
  </style>
</head>
<body>
  <div class="sheet"></div>
  <script>
    window.addEventListener("load", function() {
      setTimeout(function() { window.print(); }, 250);
    });
  </script>
</body>
</html>`);
      win.document.close();
    },
    [activeSheet, showToast, tileIn]
  );

  const tilesAcrossSheet = Math.max(1, activeSheet.widthIn / tileIn);
  const previewBgPct = `${(100 / tilesAcrossSheet).toFixed(2)}%`;

  return (
    <div className={styles.studio}>
      {/* Filter & Print Sheet Specification Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.filterRow} role="tablist" aria-label="Wrapping paper animal category">
          {FILTER_TABS.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.filterBtn}${active ? ` ${styles.filterBtnActive}` : ""}`}
                onClick={() => setFilter(t.id)}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className={styles.printControls}>
          <label className={styles.controlGroup}>
            <span className={styles.controlLabel}>Print sheet size</span>
            <select
              className={styles.select}
              value={sheetId}
              onChange={(e) => setSheetId(e.target.value)}
            >
              {PRINT_SHEET_PRESETS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({s.dpi} DPI)
                </option>
              ))}
            </select>
          </label>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Pattern tile repeat</span>
            <div className={styles.tileRangeWrap}>
              <input
                type="range"
                min={3}
                max={12}
                step={0.5}
                value={tileIn}
                onChange={(e) => setTileIn(Number(e.target.value))}
                aria-label="Pattern repeat tile size in inches"
              />
              <span className={styles.tileVal}>{tileIn}″</span>
            </div>
          </div>

          <label className={styles.checkLabel}>
            <input
              type="checkbox"
              checked={includeCropMarks}
              onChange={(e) => setIncludeCropMarks(e.target.checked)}
            />
            <span>0.125″ bleed + crop marks</span>
          </label>
        </div>
      </div>

      <p className={styles.sheetNote}>
        <strong>Active print spec:</strong> {activeSheet.label} ({Math.round(activeSheet.widthIn * activeSheet.dpi)} ×{" "}
        {Math.round(activeSheet.heightIn * activeSheet.dpi)} px @ {activeSheet.dpi} DPI
        {includeCropMarks ? " + 0.125″ full bleed & corner trim marks" : ", borderless full bleed"}).{" "}
        {activeSheet.note}
      </p>

      {/* 15 Print-Ready Wrapping Paper Cards */}
      <div className={styles.grid}>
        {visibleDesigns.map((design) => {
          const isExporting = exportingId === design.id;
          return (
            <article key={design.id} className={styles.card}>
              <header className={styles.cardHead}>
                <div className={styles.cardHeadLeft}>
                  <span className={styles.numBadge}>{design.num}</span>
                  <h3 className={styles.cardTitle}>{design.name}</h3>
                </div>
                <span className={styles.animalTag}>{design.animalTag}</span>
              </header>

              <div
                className={styles.previewWrap}
                style={{ backgroundColor: design.baseColor }}
                onClick={() => setInspectDesign(design)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setInspectDesign(design);
                  }
                }}
                aria-label={`Inspect tiled sheet preview for ${design.name}`}
              >
                <div
                  className={styles.previewTile}
                  style={{
                    backgroundImage: `url(${design.image})`,
                    backgroundSize: `${Math.max(22, Math.min(72, (tileIn / 12) * 100)).toFixed(0)}%`,
                  }}
                />
                <span className={styles.previewToggleBadge}>Inspect Full Sheet</span>
              </div>

              <div className={styles.cardBody}>
                <p className={styles.desc}>{design.description}</p>
                <div className={styles.specs}>
                  <div className={styles.specRow}>
                    <span>Stock</span>
                    <strong>{design.paperStock}</strong>
                  </div>
                  <div className={styles.specRow}>
                    <span>Pairing</span>
                    <span>{design.recommendedFinish}</span>
                  </div>
                  <div className={styles.specRow}>
                    <span>Palette</span>
                    <span className={styles.swatches}>
                      <span className={styles.swatchChip}>
                        <span
                          className={styles.swatchDot}
                          style={{ background: design.baseColor }}
                        />
                        {design.baseColor}
                      </span>
                      <span className={styles.swatchChip}>
                        <span
                          className={styles.swatchDot}
                          style={{ background: design.inkColor }}
                        />
                        {design.inkColor}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <footer className={styles.cardActions}>
                <button
                  type="button"
                  className={styles.actionPrimary}
                  disabled={isExporting}
                  onClick={() => handleExportPrintSheet(design)}
                >
                  {isExporting
                    ? "Rendering Print PNG…"
                    : `Export ${activeSheet.widthIn}″×${activeSheet.heightIn}″ Print PNG`}
                </button>
                <button
                  type="button"
                  className={styles.actionGhost}
                  onClick={() => handleDirectPrint(design)}
                >
                  Print Sheet
                </button>
                <a
                  href={design.image}
                  download={`lasting-paws-wrap-${design.num}-${design.id}-master-tile.png`}
                  className={styles.actionGhost}
                >
                  Master Tile PNG
                </a>
              </footer>
            </article>
          );
        })}
      </div>

      {/* Interactive Full-Sheet Inspector Modal */}
      {inspectDesign && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setInspectDesign(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Print sheet preview for ${inspectDesign.name}`}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <div>
                <h2 className={styles.modalTitle}>
                  #{inspectDesign.num} · {inspectDesign.name}
                </h2>
                <p className={styles.desc} style={{ marginTop: 4 }}>
                  {inspectDesign.animalTag} · {inspectDesign.paperStock} ·{" "}
                  {inspectDesign.recommendedFinish}
                </p>
              </div>
              <button
                type="button"
                className={styles.actionGhost}
                onClick={() => setInspectDesign(null)}
              >
                Close
              </button>
            </div>

            <div className={styles.sheetPreviewFrame}>
              <div
                className={styles.sheetCanvasPreview}
                style={{
                  aspectRatio: `${activeSheet.widthIn} / ${activeSheet.heightIn}`,
                  maxWidth: activeSheet.widthIn >= activeSheet.heightIn ? 680 : 480,
                  backgroundColor: inspectDesign.baseColor,
                  backgroundImage: `url(${inspectDesign.image})`,
                  backgroundSize: previewBgPct,
                }}
              >
                <span className={styles.sheetDimBadge}>
                  {activeSheet.widthIn}″ × {activeSheet.heightIn}″ · {tileIn}″ tile repeat
                </span>
              </div>
            </div>

            <div className={styles.modalActions}>
              <a
                href={inspectDesign.image}
                download={`lasting-paws-wrap-${inspectDesign.num}-${inspectDesign.id}-master-tile.png`}
                className={styles.actionGhost}
              >
                Download Master Tile
              </a>
              <button
                type="button"
                className={styles.actionGhost}
                onClick={() => handleDirectPrint(inspectDesign)}
              >
                Print Direct Sheet
              </button>
              <button
                type="button"
                className={styles.actionPrimary}
                style={{ gridColumn: "auto", padding: "8px 18px" }}
                disabled={exportingId === inspectDesign.id}
                onClick={() => handleExportPrintSheet(inspectDesign)}
              >
                {exportingId === inspectDesign.id
                  ? "Rendering Print PNG…"
                  : `Export ${activeSheet.widthIn}″×${activeSheet.heightIn}″ Print PNG`}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={styles.toast} role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

