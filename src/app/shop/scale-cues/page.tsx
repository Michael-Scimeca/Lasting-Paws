import {
  ScaleCue,
  ScaleDualCue,
  SCALE_REFERENCES,
  type ScaleProductSurface,
  type ScaleReferenceId,
} from "@/components/ScaleCue";

export const metadata = {
  title: "Scale cue options — internal",
  robots: { index: false, follow: false },
};

/** Real sizes in millimetres, paired with each piece's real workshop surface. */
const SAMPLES: {
  name: string;
  w: number;
  h: number;
  shape: "round" | "rect";
  surface: ScaleProductSurface;
  note: string;
}[] = [
  {
    name: "Collar tag keychain",
    w: 32,
    h: 32,
    shape: "round",
    surface: "metal",
    note: '1.25″ round · 32 mm',
  },
  {
    name: "Nose print disc",
    w: 89,
    h: 89,
    shape: "round",
    surface: "birch",
    note: '3.5″ maple disc · 89 mm',
  },
  {
    name: "Slate wall plaque",
    w: 127,
    h: 178,
    shape: "rect",
    surface: "slate",
    note: '5 × 7″ · 127 × 178 mm',
  },
  {
    name: "The Keepsake Case",
    w: 203,
    h: 254,
    shape: "rect",
    surface: "birch-framed",
    note: '8 × 10″ · 203 × 254 mm',
  },
  {
    name: "Clinic remembrance plaque",
    w: 305,
    h: 356,
    shape: "rect",
    surface: "birch-framed",
    note: '12 × 14″ · 305 × 356 mm',
  },
];

const OPTIONS: { id: ScaleReferenceId; layout: "beside" | "below" }[] = [
  { id: "pen", layout: "beside" },
  { id: "quarter", layout: "beside" },
  { id: "card", layout: "below" },
  { id: "switch", layout: "beside" },
];

export default function ScaleCuesPage() {
  return (
    <section style={{ paddingTop: 32, paddingBottom: 96 }}>
      <div className="wrap">
        <p className="kicker" style={{ opacity: 0.6 }}>Internal — not indexed</p>
        <h1 style={{ marginTop: 8 }}>Scale cue options</h1>
        <p style={{ maxWidth: 700, color: "var(--ink-soft)" }}>
          Every studio cutout below is cropped tight to its real outer edges and placed in an
          exact millimetre coordinate system — the pen is 140&nbsp;mm, the quarter is
          24.26&nbsp;mm, the card is 85.6 × 53.98&nbsp;mm, and the single-gang light switch is
          70 × 114&nbsp;mm. Pick the column that reads fastest and I&rsquo;ll wire it straight
          into the product pages.
        </p>

        <div style={{ overflowX: "auto", marginTop: 28 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 820 }}>
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 14px",
                    borderBottom: "1px solid var(--line)",
                    width: 175,
                  }}
                >
                  Product
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 14px",
                    borderBottom: "1px solid var(--line)",
                    background: "rgba(184, 146, 74, 0.08)",
                  }}
                >
                  <div style={{ color: "var(--yellow)" }}>Live PDP Combo ★</div>
                  <div
                    style={{
                      fontSize: "0.72rem",
                      color: "var(--ink)",
                      textTransform: "none",
                      letterSpacing: 0,
                      marginTop: 2,
                    }}
                  >
                    Credit card (width) + Pen (height)
                  </div>
                  <div
                    style={{
                      fontSize: "0.72rem",
                      color: "var(--on-bg-soft)",
                      textTransform: "none",
                      letterSpacing: 0,
                    }}
                  >
                    Active on every product page
                  </div>
                </th>
                {OPTIONS.map((o) => {
                  const meta = SCALE_REFERENCES[o.id];
                  return (
                    <th
                      key={o.id}
                      style={{
                        textAlign: "left",
                        padding: "12px 14px",
                        borderBottom: "1px solid var(--line)",
                      }}
                    >
                      <div>{meta.label}</div>
                      <div
                        style={{
                          fontSize: "0.72rem",
                          color: "var(--yellow)",
                          textTransform: "none",
                          letterSpacing: 0,
                          marginTop: 2,
                        }}
                      >
                        {meta.sizeNote}
                      </div>
                      <div
                        style={{
                          fontSize: "0.72rem",
                          color: "var(--on-bg-soft)",
                          textTransform: "none",
                          letterSpacing: 0,
                        }}
                      >
                        {meta.bestFor}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {SAMPLES.map((s) => (
                <tr key={s.name}>
                  <td
                    style={{
                      padding: "18px 14px",
                      borderBottom: "1px solid var(--line)",
                      verticalAlign: "middle",
                    }}
                  >
                    <strong style={{ display: "block" }}>{s.name}</strong>
                    <span style={{ fontSize: "0.78rem", color: "var(--on-bg-soft)" }}>
                      {s.note}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "18px 14px",
                      borderBottom: "1px solid var(--line)",
                      verticalAlign: "middle",
                      background: "rgba(184, 146, 74, 0.05)",
                    }}
                  >
                    <div style={{ maxWidth: 195, margin: "0 auto" }}>
                      <ScaleDualCue
                        widthMm={s.w}
                        heightMm={s.h}
                        shape={s.shape}
                        surface={s.surface}
                        productLabel={s.name}
                      />
                    </div>
                  </td>
                  {OPTIONS.map((o) => (
                    <td
                      key={o.id}
                      style={{
                        padding: "18px 14px",
                        borderBottom: "1px solid var(--line)",
                        verticalAlign: "middle",
                      }}
                    >
                      <div style={{ maxWidth: 185, margin: "0 auto" }}>
                        <ScaleCue
                          widthMm={s.w}
                          heightMm={s.h}
                          shape={s.shape}
                          surface={s.surface}
                          reference={o.id}
                          layout={o.layout}
                          productLabel={s.name}
                        />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
