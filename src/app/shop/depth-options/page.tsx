import { DepthOptionsLab } from "@/components/DepthOptionsLab";

export const metadata = {
  title: "Depth options — internal",
  robots: { index: false, follow: false },
};

export default function DepthOptionsPage() {
  return (
    <section style={{ paddingTop: 32, paddingBottom: 96 }}>
      <div className="wrap">
        <p className="kicker" style={{ opacity: 0.6 }}>Internal — not indexed</p>
        <h1 style={{ marginTop: 8 }}>Giving the preview real form</h1>
        <p style={{ maxWidth: 700, color: "var(--ink-soft)" }}>
          Four ways to stop the keepsake preview reading as a flat sticker. The Z offsets are
          the product&rsquo;s own millimetres — the fur vial really does stand 7&nbsp;mm proud of
          the board and the clay recess really is 3&nbsp;mm deep — so what you see is the real
          geometry, not an effect dialled in by eye.
        </p>
        <div style={{ marginTop: 28 }}>
          <DepthOptionsLab />
        </div>
      </div>
    </section>
  );
}
