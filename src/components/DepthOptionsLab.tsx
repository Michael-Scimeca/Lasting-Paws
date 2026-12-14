"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

/**
 * Four ways to give the keepsake preview depth, side by side and tiltable.
 *
 * The point of showing them together is that the difference is only visible in motion.
 * Still, they all look fine; moving, the flat one gives itself away because its inserts
 * swim with the surface instead of standing on it.
 *
 * Z offsets below are the product's real millimetres — the vial really does stand 7 mm
 * proud and the clay recess really is 3 mm deep — so the parallax is not a guess.
 */

const KeepsakeThree = dynamic(() => import("./KeepsakeThree"), {
  ssr: false,
  loading: () => <p className="lp-depth-loading">Loading the 3D scene…</p>,
});

const PX_PER_MM = 2.07; // the stage shows 203 mm across about 420 px

/**
 * How far back the board face sits. Without this a recessed insert at a negative Z renders
 * behind the board image and vanishes — the clay paw disappeared entirely in the 3D modes
 * until this was added. The board is the bottom of the well, not the top of it.
 */
const BOARD_Z_MM = -10;

interface Layer {
  id: string;
  label: string;
  /** Real height relative to the backplate face, in millimetres. */
  zMm: number;
  style: React.CSSProperties;
  content: React.ReactNode;
}

const LAYERS: Layer[] = [
  {
    id: "clay",
    label: "Clay paw recess",
    zMm: -3,
    style: { left: "9%", top: "11%", width: "27%", aspectRatio: "1", borderRadius: "50%" },
    content: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/images/frame-builder/insert-clay-paw.png" alt="" />
    ),
  },
  {
    id: "vial",
    label: "Fur vial",
    zMm: 7,
    style: { left: "41%", top: "9%", width: "16%", aspectRatio: "0.46" },
    content: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/images/frame-builder/insert-fur-vial.png" alt="" />
    ),
  },
  {
    id: "photo",
    label: "Framed photo",
    zMm: 4,
    style: { left: "62%", top: "11%", width: "29%", aspectRatio: "1.1" },
    content: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/images/frame-builder/sample-pet-portrait.jpg" alt="" />
    ),
  },
  {
    id: "collar",
    label: "Collar strap",
    zMm: 3,
    style: { left: "12%", top: "72%", width: "76%", aspectRatio: "7.8" },
    content: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/images/frame-builder/insert-collar-leather.png" alt="" />
    ),
  },
];

type Mode = "flat" | "parallax" | "lit";

function Specimen({ mode, tilt }: { mode: Mode; tilt: { rx: number; ry: number } }) {
  const is3d = mode !== "flat";
  return (
    <div
      className="lp-depth-stage"
      style={{
        perspective: "1100px",
      }}
    >
      <div
        className="lp-depth-case"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: is3d ? "preserve-3d" : "flat",
        }}
      >
        <div className="lp-depth-backer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/engraving-blanks/grain-birch.jpg"
            alt=""
            className="lp-depth-grain"
            style={{ transform: is3d ? `translateZ(${(BOARD_Z_MM * PX_PER_MM).toFixed(2)}px)` : undefined }}
          />
          <div
            className="lp-depth-engraving"
            style={{ transform: is3d ? `translateZ(${(BOARD_Z_MM * PX_PER_MM).toFixed(2)}px)` : undefined }}
          >
            <strong>Cody</strong>
            <span>FOREVER IN OUR HEARTS · 2008–2025</span>
          </div>

          {LAYERS.map((l) => {
            // Heights are measured from the board face, which itself sits at BOARD_Z_MM.
            const z = is3d ? (l.zMm - BOARD_Z_MM) * PX_PER_MM : 0;
            // Light comes from upper-left, so a proud object throws down-right and a
            // recess darkens on the side nearest the light.
            const shadow =
              mode === "lit"
                ? l.zMm >= 0
                  ? `${Math.max(1, l.zMm * 0.9)}px ${Math.max(1, l.zMm * 1.3)}px ${Math.max(
                      2,
                      l.zMm * 2.1
                    )}px rgba(40,26,12,0.42)`
                  : `inset ${Math.abs(l.zMm) * 1.4}px ${Math.abs(l.zMm) * 1.1}px ${
                      Math.abs(l.zMm) * 2.4
                    }px rgba(40,26,12,0.5)`
                : undefined;
            return (
              <div
                key={l.id}
                className="lp-depth-layer"
                style={{
                  ...l.style,
                  transform: is3d ? `translateZ(${z.toFixed(2)}px)` : undefined,
                  boxShadow: shadow,
                }}
              >
                {l.content}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const OPTIONS: { mode: Mode; title: string; blurb: string; cost: string }[] = [
  {
    mode: "flat",
    title: "1 · Flat (what you have)",
    blurb:
      "Every insert sits on the same plane. Tilt it and they travel with the surface, which is what makes it read as a printed sticker rather than a box.",
    cost: "No change",
  },
  {
    mode: "parallax",
    title: "2 · CSS 3D parallax",
    blurb:
      "Same layers, each pushed to its real height: the vial stands 7 mm proud, the clay sits 3 mm down. Tilt and the vial genuinely slides across the wood behind it.",
    cost: "No new dependency",
  },
  {
    mode: "lit",
    title: "3 · CSS 3D with light",
    blurb:
      "Option 2 plus shadows that follow from the heights — proud parts cast down-right, the clay recess darkens inside. This is where it stops looking like layers.",
    cost: "No new dependency",
  },
];

export function DepthOptionsLab() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setTilt({ rx: (0.5 - y) * 22, ry: (x - 0.5) * 26 });
  };

  return (
    <div>
      <div className="lp-depth-controls">
        <label>
          <span>Tilt X {tilt.rx.toFixed(0)}°</span>
          <input
            type="range"
            min={-28}
            max={28}
            value={tilt.rx}
            onChange={(e) => setTilt((t) => ({ ...t, rx: Number(e.target.value) }))}
          />
        </label>
        <label>
          <span>Tilt Y {tilt.ry.toFixed(0)}°</span>
          <input
            type="range"
            min={-32}
            max={32}
            value={tilt.ry}
            onChange={(e) => setTilt((t) => ({ ...t, ry: Number(e.target.value) }))}
          />
        </label>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTilt({ rx: 0, ry: 0 })}>
          Straight on
        </button>
      </div>
      <p className="lp-depth-hint">
        Move the sliders, or hover any of the first three. The difference only shows in motion.
      </p>

      <div className="lp-depth-grid">
        {OPTIONS.map((o) => (
          <section key={o.mode} className="lp-depth-card">
            <h3>{o.title}</h3>
            <div onMouseMove={onMove} onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}>
              <Specimen mode={o.mode} tilt={tilt} />
            </div>
            <p className="lp-depth-blurb">{o.blurb}</p>
            <p className="lp-depth-cost">{o.cost}</p>
          </section>
        ))}

        <section className="lp-depth-card">
          <h3>4 · Real 3D (three.js)</h3>
          <div className="lp-depth-stage lp-depth-three">
            <KeepsakeThree />
          </div>
          <p className="lp-depth-blurb">
            Actual geometry built from the same millimetres: the clay disc is sunk into the
            backplate, the vial is glass that refracts, the frame casts onto the board. Drag it
            to spin. The engraved name is drawn to a texture so no web font has to load.
          </p>
          <p className="lp-depth-cost">
            Adds three.js + @react-three/fiber (~600 KB). Needs its own geometry per product.
          </p>
        </section>
      </div>
    </div>
  );
}
