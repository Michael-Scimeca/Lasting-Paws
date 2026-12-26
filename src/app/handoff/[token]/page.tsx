import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildCutFileSvg } from "@/lib/cutfile";
import { cutFileNotes } from "@/lib/cutFileShapes";
import { specFromQuery } from "@/lib/cutFileQuery";
import { readHandoffToken } from "@/lib/handoffLink";
import { buildHandoffNote } from "@/lib/handoffNote";
import { CUT_LAYERS } from "@/lib/cutLayers";

/* A job sheet for one person, not a page of the site. Keeping it out of the
 * index matters more than usual: the link is the only thing protecting a
 * customer's order, and a search engine that finds one has published it. */
export const metadata: Metadata = {
  title: "Cut file",
  robots: { index: false, follow: false, nocache: true },
};
export const dynamic = "force-dynamic";

export default async function HandoffPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const payload = readHandoffToken(token);
  if (!payload) notFound();

  const query = new URLSearchParams(payload.query);
  const spec = specFromQuery(query);
  spec.kerfMm = 0; // never carried to someone else's beam
  const svg = buildCutFileSvg(spec);

  const note = buildHandoffNote({
    reference: payload.reference,
    widthMm: spec.widthMm,
    heightMm: spec.heightMm,
    kerfMm: 0,
    piece: {
      clay: Boolean(spec.clayDiscMm),
      vial: Boolean(spec.vialPocketMm),
      photo: Boolean(spec.photoApertureMm),
      collar: Boolean(spec.collarSlotMm),
    },
    notInFile: cutFileNotes(svg),
  });

  const expires = new Date(payload.exp * 1000).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const layers: { role: keyof typeof CUT_LAYERS; label: string; what: string }[] = [
    { role: "engrave", label: "Engrave", what: "filled areas, burned into the face" },
    { role: "cut", label: "Cut", what: "through the blank" },
    { role: "score", label: "Score", what: "shallow surface line, not through" },
    { role: "applique", label: "Appliqué", what: "cut from separate 1/8″ stock" },
  ];

  return (
    <main className="lp-handoff">
      <header className="lp-handoff-head">
        <p className="lp-handoff-kicker">Cut file</p>
        <h1>{payload.reference}</h1>
        <p className="lp-handoff-sub">
          {spec.widthMm} &times; {spec.heightMm} mm blank. Everything needed to cut this
          piece is on this page. Link expires {expires}.
        </p>
      </header>

      <section className="lp-handoff-grid">
        <div className="lp-handoff-drawing">
          {/* The file itself, drawn as the machine reads it rather than as a
              picture of the finished piece: black is what burns, red is what
              cuts, and that is the only thing the person cutting has to get
              right. */}
          <div
            className="lp-handoff-svg"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <p className="lp-handoff-caption">
            Shown at true proportions. Colours are the operation, not decoration.
          </p>
        </div>

        <aside className="lp-handoff-side">
          <a className="lp-handoff-dl" href={`/api/handoff/${token}/cutfile`} download>
            Download the cut file (SVG)
          </a>
          <ul className="lp-handoff-layers">
            {layers.map((l) => (
              <li key={l.role}>
                <span className="lp-handoff-sw" style={{ background: CUT_LAYERS[l.role] }} />
                <span>
                  <b>{l.label}</b>
                  <code>{CUT_LAYERS[l.role]}</code>
                  <em>{l.what}</em>
                </span>
              </li>
            ))}
          </ul>
          <p className="lp-handoff-warn">
            Import at 1:1. No kerf compensation is applied &mdash; take out your own.
            Engrave before cutting: once the blank is free it can shift.
          </p>
        </aside>
      </section>

      <section className="lp-handoff-note">
        <h2>Notes for cutting</h2>
        <pre>{note}</pre>
      </section>
    </main>
  );
}
