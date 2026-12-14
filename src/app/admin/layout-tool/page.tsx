import { KeepsakeLayoutEditor } from "@/components/KeepsakeLayoutEditor";

export const metadata = {
  title: "Layout tool — admin",
  robots: { index: false, follow: false },
};

export default function LayoutToolPage() {
  return (
    <section style={{ paddingTop: 32, paddingBottom: 96 }}>
      <div className="wrap">
        <p className="kicker" style={{ opacity: 0.6 }}>Admin · bench</p>
        <h1 style={{ marginTop: 8 }}>Layout &amp; cut list</h1>
        <p style={{ maxWidth: 720, color: "var(--ink-soft)" }}>
          Move the recesses where you want them and the measurements follow. Every position is
          real millimetres from the bottom-left corner of the blank — the same origin the Ray5
          homes to — so the arrangement on screen is the specification, not a picture of one.
        </p>
        <div style={{ marginTop: 26 }}>
          <KeepsakeLayoutEditor />
        </div>
      </div>
    </section>
  );
}
