"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LAUNCH_TASKS,
  PLAYBOOK_HEADLINE,
  PLAYBOOK_SECTIONS,
  PLAYBOOK_SOURCES,
  type PlaybookSection,
} from "@/data/growth-playbook";

const DONE_KEY = "lp.launchTasksDone";

/** Etsy's published US fee schedule, kept here so the maths is auditable. */
const ETSY = {
  listing: 0.2,
  transaction: 0.065,
  processingPct: 0.03,
  processingFlat: 0.25,
};

function etsyFees(price: number, offsite: 0 | 0.12 | 0.15) {
  const standard =
    ETSY.listing + price * ETSY.transaction + (price * ETSY.processingPct + ETSY.processingFlat);
  const offsiteFee = Math.min(price * offsite, 100);
  return { standard, offsiteFee, total: standard + offsiteFee };
}

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function SectionBody({ section }: { section: PlaybookSection }) {
  return (
    <div className="lp-pb-body">
      <p className="lp-pb-lead">{section.lead}</p>

      {section.blocks.map((block, i) => {
        if (block.type === "points") {
          return (
            <div key={i} className="lp-pb-block">
              <h4>{block.heading}</h4>
              <ul className="lp-pb-points">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          );
        }

        if (block.type === "table") {
          return (
            <div key={i} className="lp-pb-block">
              <h4>{block.heading}</h4>
              <div className="lp-pb-tablewrap">
                <table className="lp-pb-table">
                  <thead>
                    <tr>
                      {block.columns.map((c) => (
                        <th key={c}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td key={c}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        return (
          <div key={i} className="lp-pb-block">
            {block.heading && <h4>{block.heading}</h4>}
            <div className="lp-pb-notes">
              {block.items.map((note, n) => (
                <p key={n} className={`lp-pb-note is-${note.kind}`}>
                  <span className="lp-pb-note-tag">
                    {note.kind === "legal" ? "Check with counsel" : note.kind === "warn" ? "Watch out" : "Note"}
                  </span>
                  {note.text}
                </p>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function GrowthPlaybook() {
  const [active, setActive] = useState<PlaybookSection["id"]>("channels");
  const [price, setPrice] = useState(85);
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DONE_KEY);
      if (raw) setDone(JSON.parse(raw));
    } catch {
      /* no persistence available */
    }
  }, []);

  const toggleTask = (task: string) => {
    setDone((prev) => {
      const next = prev.includes(task) ? prev.filter((t) => t !== task) : [...prev, task];
      try {
        window.localStorage.setItem(DONE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const fees = useMemo(
    () => ({
      none: etsyFees(price, 0),
      fifteen: etsyFees(price, 0.15),
      twelve: etsyFees(price, 0.12),
    }),
    [price]
  );

  const totalTasks = LAUNCH_TASKS.reduce((n, p) => n + p.items.length, 0);
  const section = PLAYBOOK_SECTIONS.find((s) => s.id === active) ?? PLAYBOOK_SECTIONS[0];

  return (
    <div className="lp-admin-panel">
      <div className="lp-pb-head">
        <h2>Growth &amp; marketing playbook</h2>
        <p>{PLAYBOOK_HEADLINE}</p>
        <p className="lp-pb-stamp">
          Researched December 2026. Fee schedules and ad costs move — re-check anything you are
          about to spend money on.
        </p>
      </div>

      <div className="lp-pb-tabs" role="tablist" aria-label="Playbook sections">
        {PLAYBOOK_SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={active === s.id}
            className={`lp-pb-tab${active === s.id ? " is-active" : ""}`}
            onClick={() => setActive(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <SectionBody section={section} />

      {active === "channels" && (
        <div className="lp-pb-block lp-pb-calc">
          <h4>What Etsy would keep from your price</h4>
          <label htmlFor="lp-pb-price">
            Listing price
            <input
              id="lp-pb-price"
              type="number"
              min={5}
              max={500}
              step={1}
              value={price}
              onChange={(e) => setPrice(Math.max(1, Number(e.target.value) || 0))}
            />
          </label>
          <div className="lp-pb-calc-grid">
            <div>
              <span>Standard fees</span>
              <strong>{money(fees.none.total)}</strong>
              <small>
                {((fees.none.total / price) * 100).toFixed(1)}% · you keep{" "}
                {money(price - fees.none.total)}
              </small>
            </div>
            <div>
              <span>If Offsite Ads sent it (15%)</span>
              <strong>{money(fees.fifteen.total)}</strong>
              <small>
                {((fees.fifteen.total / price) * 100).toFixed(1)}% · you keep{" "}
                {money(price - fees.fifteen.total)}
              </small>
            </div>
            <div>
              <span>Mandatory tier (12%, over $10k)</span>
              <strong>{money(fees.twelve.total)}</strong>
              <small>
                {((fees.twelve.total / price) * 100).toFixed(1)}% · you keep{" "}
                {money(price - fees.twelve.total)}
              </small>
            </div>
          </div>
          <p className="lp-pb-calc-note">
            Before materials, packaging, shipping and your own time. If you charge shipping
            separately, the 6.5% and 3% apply to that too.
          </p>
        </div>
      )}

      <div className="lp-pb-block">
        <h4>
          90-day launch checklist{" "}
          <span className="lp-pb-progress">
            {done.length} / {totalTasks} done
          </span>
        </h4>
        <div className="lp-pb-phases">
          {LAUNCH_TASKS.map((phase) => (
            <div key={phase.phase} className="lp-pb-phase">
              <h5>{phase.phase}</h5>
              <ul>
                {phase.items.map((item) => (
                  <li key={item}>
                    <label className={done.includes(item) ? "is-done" : undefined}>
                      <input
                        type="checkbox"
                        checked={done.includes(item)}
                        onChange={() => toggleTask(item)}
                      />
                      <span>{item}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="lp-pb-block">
        <h4>Primary sources</h4>
        <ul className="lp-pb-points">
          {PLAYBOOK_SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer noopener">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
