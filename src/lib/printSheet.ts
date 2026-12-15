/**
 * The bench copy: what gets pinned up beside the machine, and the paper template
 * that gets laid on the blank.
 *
 * The build sheet already exists on screen, and a screen is the wrong place for
 * it — the operator is standing at a laser with the lid open and a blank in one
 * hand. This renders the same data as a print document, and adds the one thing
 * a screen cannot give: the piece drawn at its true size, so placement can be
 * checked against the actual blank before anything is cut.
 *
 * SCALE IS THE WHOLE POINT, so it is made checkable rather than asserted. Every
 * page carries a 100 mm ruler. Browsers quietly shrink to fit by default, and a
 * template that is 97% of size looks perfectly convincing right up until the
 * recess is cut 6 mm off. If the ruler does not measure 100 mm, the print was
 * scaled and the template is worthless — which the sheet says in those words.
 */

export interface PrintOp {
  label: string;
  layer: string;
  xMm: number;
  yMm: number;
  wMm: number;
  hMm: number;
  offBoard?: boolean;
}

export interface BenchSheetInput {
  reference: string;
  petName: string;
  /** Label/value rows exactly as the on-screen build sheet lists them. */
  spec: Array<[string, string]>;
  /** Cut operations read back out of the cut file, or null if not read. */
  ops: PrintOp[] | null;
  /** The cut file itself, as SVG text. */
  svg: string;
  widthMm: number;
  heightMm: number;
}

/**
 * Printable area, millimetres.
 *
 * US Letter at 5 mm margins. An 8 x 10" blank is 203 mm wide and Letter at the
 * usual 10 mm margins gives 196, so the ordinary margin cannot print this shop's
 * commonest piece at size. At 5 mm it fits with 3 mm to spare. Anything bigger
 * tiles rather than being silently shrunk.
 */
const USABLE_W = 206;
const USABLE_H = 269;

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** A 100 mm bar with 10 mm ticks, for checking the printer did not rescale. */
function ruler(): string {
  const ticks = Array.from(
    { length: 11 },
    (_, i) => `<span class="tick" style="left:${i * 10}mm">${i % 5 === 0 ? i * 10 : ""}</span>`
  ).join("");
  return `
  <div class="ruler-wrap">
    <div class="ruler">${ticks}</div>
    <p class="ruler-note">
      This bar is 100&nbsp;mm. Measure it. If it is not 100&nbsp;mm the printer scaled the
      page — set scaling to 100% (not “fit to page”) and print again, or the template below
      is the wrong size.
    </p>
  </div>`;
}

/**
 * Strips the outer svg element's own width and height.
 *
 * The cut file declares itself in millimetres, which is right for LightBurn and
 * wrong here: inside a tile the element has to be positioned and sized by this
 * stylesheet. The viewBox is left alone, so the drawing keeps its true
 * proportions and one user unit stays one millimetre.
 */
function bareSvg(svg: string): string {
  const open = svg.match(/<svg[\s\S]*?>/);
  if (!open) return svg;
  const stripped = open[0]
    .replace(/\swidth="[^"]*"/i, "")
    .replace(/\sheight="[^"]*"/i, "");
  return svg.replace(open[0], stripped);
}

export function buildBenchSheet(input: BenchSheetInput): string {
  const { reference, petName, spec, ops, svg, widthMm, heightMm } = input;

  const cols = Math.max(1, Math.ceil(widthMm / USABLE_W));
  const rows = Math.max(1, Math.ceil(heightMm / USABLE_H));
  const tiled = cols * rows > 1;
  /* Split evenly rather than filling each sheet before starting the next. Both
   * give the same number of pages, but filling first leaves the remainder on
   * its own: a 254 mm blank came out as a 206 mm sheet and a 48 mm ribbon, and
   * trimming and butting a ribbon straight is how a template picks up the error
   * it was printed to catch. Even columns are two halves that meet down the
   * middle. */
  const tileW = widthMm / cols;
  const tileH = heightMm / rows;

  const specRows = spec
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join("");

  const opRows = ops
    ? ops
        .map(
          (o) =>
            `<tr class="${o.offBoard ? "off" : ""}">` +
            `<td>${esc(o.label)}</td><td>${esc(o.layer)}</td>` +
            `<td>${o.xMm.toFixed(1)}</td><td>${o.yMm.toFixed(1)}</td>` +
            `<td>${o.wMm.toFixed(1)} × ${o.hMm.toFixed(1)}</td>` +
            `<td>${o.offBoard ? "OFF THE BLANK" : ""}</td></tr>`
        )
        .join("")
    : "";

  const templatePages = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      templatePages.push(`
    <section class="page template">
      <header class="tile-head">
        <strong>${esc(petName)}</strong> · ${esc(reference)} · template at 1:1
        ${tiled ? `· sheet ${r * cols + c + 1} of ${cols * rows} (column ${c + 1}, row ${r + 1})` : ""}
      </header>
      ${ruler()}
      <div class="tile" style="width:${tileW.toFixed(2)}mm;height:${tileH.toFixed(2)}mm">
        <div class="tile-inner" style="left:${(-c * tileW).toFixed(2)}mm;top:${(-r * tileH).toFixed(
        2
      )}mm;width:${widthMm}mm;height:${heightMm}mm">
          ${bareSvg(svg)}
        </div>
      </div>
      ${
        tiled
          ? `<p class="tile-note">Trim this sheet to the outline and butt it against the others — do not overlap them, the edges meet exactly.</p>`
          : ""
      }
    </section>`);
    }
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(petName)} — ${esc(reference)} — bench sheet</title>
<style>
  @page { size: Letter; margin: 5mm; }
  * { box-sizing: border-box; }
  body {
    font: 11pt/1.45 "Helvetica Neue", Arial, sans-serif;
    color: #111; margin: 0; background: #fff;
  }
  .page { page-break-after: always; }
  .page:last-child { page-break-after: auto; }

  h1 { font-size: 17pt; margin: 0 0 2mm; }
  .sub { color: #555; margin: 0 0 6mm; font-size: 10pt; }
  h2 { font-size: 12pt; margin: 7mm 0 2mm; border-bottom: 1px solid #999; padding-bottom: 1mm; }

  table { width: 100%; border-collapse: collapse; font-size: 10pt; }
  th, td { text-align: left; vertical-align: top; padding: 1.2mm 2mm; border-bottom: 1px solid #ddd; }
  th { width: 42mm; font-weight: 600; color: #333; }
  table.ops th { width: auto; }
  table.ops td:nth-child(3), table.ops td:nth-child(4) { text-align: right; width: 18mm; }
  tr.off td { color: #a11; font-weight: 700; }

  .warn { border: 1.5pt solid #a11; color: #a11; padding: 3mm; margin: 5mm 0; font-weight: 600; }
  .checklist { font-size: 10pt; }
  .checklist li { margin-bottom: 2mm; }

  .ruler-wrap { margin: 0 0 5mm; }
  .ruler {
    position: relative; width: 100mm; height: 6mm;
    border: 0.4mm solid #111; border-top: none;
  }
  .ruler .tick {
    position: absolute; top: 0; width: 0; height: 3mm;
    border-left: 0.3mm solid #111; font-size: 6pt; padding-left: 0.6mm; color: #111;
  }
  .ruler-note { font-size: 8pt; color: #333; margin: 1mm 0 0; max-width: 150mm; }

  .tile-head { font-size: 9pt; color: #333; margin-bottom: 3mm; }
  .tile { position: relative; overflow: hidden; outline: 0.3mm dashed #bbb; }
  .tile-inner { position: absolute; }
  .tile-inner svg { width: 100%; height: 100%; display: block; }
  .tile-note { font-size: 8pt; color: #333; margin-top: 2mm; }

  @media screen {
    body { background: #f4f4f4; padding: 8mm; }
    .page { background: #fff; padding: 10mm; margin: 0 auto 8mm; width: 216mm; box-shadow: 0 1px 6px rgba(0,0,0,.2); }
  }
</style>
</head>
<body>
  <section class="page">
    <h1>${esc(petName)} — ${esc(reference)}</h1>
    <p class="sub">Workshop build sheet · printed ${new Date().toLocaleString()}</p>

    <h2>The piece</h2>
    <table>${specRows}</table>

    ${
      ops
        ? `<h2>Operations</h2>
    <table class="ops">
      <thead><tr><th>What</th><th>Layer</th><th>X mm</th><th>Y mm</th><th>Size mm</th><th></th></tr></thead>
      <tbody>${opRows}</tbody>
    </table>
    <p class="sub" style="margin-top:3mm">
      Positions are measured from the cut file itself, from the top-left of the blank, which is
      where the laser starts.
    </p>`
        : `<p class="warn">Cut positions were not read before printing. Use “Show cut positions”
      on the order first if the bench needs them.</p>`
    }

    ${
      ops && ops.some((o) => o.offBoard)
        ? `<p class="warn">Something in this file falls outside the blank. Do not run it until that is fixed.</p>`
        : ""
    }

    <h2>Before the lid closes</h2>
    <ol class="checklist">
      <li>Blank is the right stock, right way up, and square against the stops.</li>
      <li>Focus set for this thickness.</li>
      <li>Frame the outline and watch it travel the whole way round.</li>
      <li>Settings came from a tile you burned on this material, not from the table.</li>
      <li>Extraction on. Stay with the machine while it runs.</li>
    </ol>
  </section>
${templatePages.join("\n")}
</body>
</html>`;
}
