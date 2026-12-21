/**
 * Turning a drawing on screen into a file on disk.
 *
 * Two kinds of export, because the two kinds of layer are not the same thing.
 *
 * A machine layer is geometry, and it leaves as SVG in the colours the cut file
 * uses — LightBurn maps layers by exact hue, so an export that carried the
 * screen inks would import as the wrong operation. What is downloaded is the
 * file's own geometry, restored to the file's own contract.
 *
 * An art layer is a photograph of a clay print or a strip of leather. There is
 * no vector of those to hand out, so they leave as PNG.
 */

const NS = "http://www.w3.org/2000/svg";

/**
 * Rasterising an SVG means loading it through an <img>, and an <img> is
 * sandboxed: it fetches nothing of its own. Every texture referenced by URL
 * would come out blank, which on a board made of wood texture is the whole
 * picture. So each one is fetched here and written into the markup as data
 * before the handoff.
 *
 * Fetched once per URL per export, because the same board texture is usually
 * referenced by the backer and by every raised appliqué piece on it.
 */
async function inlineImages(svg: SVGSVGElement): Promise<void> {
  const nodes = Array.from(svg.querySelectorAll("image"));
  const cache = new Map<string, Promise<string>>();
  await Promise.all(
    nodes.map(async (img) => {
      const href = img.getAttribute("href") ?? img.getAttribute("xlink:href");
      if (!href || href.startsWith("data:")) return;
      if (!cache.has(href)) {
        cache.set(
          href,
          fetch(href)
            .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
            .then(
              (b) =>
                new Promise<string>((res, rej) => {
                  const fr = new FileReader();
                  fr.onload = () => res(String(fr.result));
                  fr.onerror = () => rej(fr.error);
                  fr.readAsDataURL(b);
                })
            )
        );
      }
      try {
        const data = await cache.get(href)!;
        img.setAttribute("href", data);
        img.removeAttribute("xlink:href");
      } catch {
        /* A texture that will not load is dropped rather than left pointing at
         * a URL the raster step cannot follow: a missing board reads as an
         * obvious hole, where a silently skipped fetch reads as a finished
         * export that happens to be blank. */
        img.remove();
      }
    })
  );
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  /* Not on the next frame: Chrome holds a download from a plain-http address
   * (the shop opened by its LAN IP, say) until the person clicks Keep, and
   * reads the blob only then. Freed that early, the file never arrives and
   * sits as "Unconfirmed ….crdownload". A minute covers the confirmation. */
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function svgDocumentFor(
  content: SVGElement[],
  widthMm: number,
  heightMm: number,
  minX = 0,
  minY = 0
): SVGSVGElement {
  const out = document.createElementNS(NS, "svg");
  out.setAttribute("xmlns", NS);
  /* Real-world units on the root and user units in the viewBox, so the file
   * imports at 1:1 millimetres instead of at whatever a point happens to be. */
  out.setAttribute("width", `${widthMm}mm`);
  out.setAttribute("height", `${heightMm}mm`);
  out.setAttribute("viewBox", `${minX} ${minY} ${widthMm} ${heightMm}`);
  content.forEach((c) => out.appendChild(c));
  return out;
}

export function downloadSvg(svg: SVGSVGElement, filename: string): void {
  const text = new XMLSerializer().serializeToString(svg);
  download(new Blob([text], { type: "image/svg+xml;charset=utf-8" }), filename);
}

export async function downloadPng(
  svg: SVGSVGElement,
  filename: string,
  pxWide = 1600
): Promise<void> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  await inlineImages(clone);
  const vb = (clone.getAttribute("viewBox") ?? "0 0 100 100").split(/\s+/).map(Number);
  const ratio = vb[3] / vb[2] || 1;
  const w = pxWide;
  const h = Math.round(pxWide * ratio);
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));

  const text = new XMLSerializer().serializeToString(clone);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;

  const img = new Image();
  /* Everything is inline data by now, so nothing is fetched and the canvas
   * stays clean enough to read back. */
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = () => rej(new Error("The drawing could not be rasterised."));
    img.src = url;
  });

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser would not provide a canvas to draw on.");
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("The image could not be encoded.");
  download(blob, filename);
}

/** A filename the bench can read at a glance, and a filesystem will accept. */
export function proofFileName(reference: string, layer: string, ext: string): string {
  const safe = (s: string) =>
    s.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "proof";
  return `${safe(reference)}-${safe(layer)}.${ext}`;
}

/** Hands the browser a text file, for notes that travel beside a cut file. */
export function downloadText(text: string, filename: string): void {
  /* A data: URL, not a blob: one. Opened by a plain-http address (the shop on
   * its LAN IP), Chrome holds a blob download until the person clicks Keep, and
   * it sits as "Unconfirmed ….crdownload"; a data: URL is not held, which is
   * why the PNG beside these files always arrived. Encoded in chunks so a large
   * file (an embedded photo) does not overflow the call stack. */
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  const a = document.createElement("a");
  a.href = `data:application/octet-stream;base64,${btoa(bin)}`;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * Fetches a generated file and saves it under a name of our choosing.
 *
 * Rather than pointing a download link straight at the endpoint: the browser
 * names such a file from the URL, and a hand-off pack whose three files do not
 * share a name is three files someone has to work out the relationship between.
 */
export async function downloadFromUrl(url: string, filename: string): Promise<void> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`The cut file endpoint returned ${res.status}.`);
  const blob = await res.blob();
  const obj = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = obj;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(obj), 60_000); // see downloadText
}
