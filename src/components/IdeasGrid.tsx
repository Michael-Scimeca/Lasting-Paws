"use client";

import { useState } from "react";
import { IDEA_FILTERS, IDEAS, IdeaCategory } from "@/data/ideas";
import { BlobAccent, BlobMaskedImage } from "@/components/BlobMaskedImage";

const ACCENT_CYCLE: BlobAccent[] = ["yellow", "cyan", "mint", "orange"];

export function IdeasGrid() {
  const [activeFilter, setActiveFilter] = useState<"all" | IdeaCategory>("all");

  const visibleIdeas =
    activeFilter === "all"
      ? IDEAS
      : IDEAS.filter((item) => item.cat === activeFilter);

  return (
    <>
      <div className="ideas-intro">
        <div className="wrap wrap-ideas">
          <h1>{IDEAS.length} Etsy &amp; specialty-shop keepsakes you can make on a Longer Ray5 10W</h1>
          <p className="lede">
            Every piece below is cut or engraved on a 10W blue diode laser using 3mm Baltic birch or
            walnut plywood, veg-tan leather, natural slate, corked glass vials, or clear/tinted
            acrylic — zero CNC routing and zero fiber laser needed.
          </p>
          <div className="filters" role="group" aria-label="Filter ideas by category">
            {IDEA_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="pill-btn"
                aria-pressed={activeFilter === f.id}
                onClick={() => setActiveFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section style={{ padding: "34px 0 80px" }}>
        <div className="wrap wrap-ideas">
          <div className="grid cols-3 ideas-grid">
            {visibleIdeas.map((item, idx) => (
              <article key={item.id} className="card">
                <BlobMaskedImage
                  src={item.image}
                  alt={item.alt}
                  variant={(idx % 4) as 0 | 1 | 2 | 3}
                  accent={ACCENT_CYCLE[idx % 4]}
                  stripeColor={ACCENT_CYCLE[(idx + 1) % 4]}
                />
                <span className="idea-badge">{item.badge}</span>
                <div className="idea-card-top">
                  <h3>{item.title}</h3>
                  <span className="price">{item.price}</span>
                </div>
                <p>{item.description}</p>
                <div className="spec-box">
                  <span>
                    <strong>Materials:</strong> {item.materials}
                  </span>
                  <span>
                    <strong>Ray5 10W:</strong> {item.laserNotes}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

