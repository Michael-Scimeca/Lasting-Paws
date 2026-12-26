"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NumberField } from "./NumberField";
import {
  MATERIALS,
  PRODUCT_BOMS,
  bomCost,
  reorderPoint,
  unitCost,
  type Material,
} from "@/data/materials";

interface Stock {
  onHand: Record<string, number>;
  usagePerDay: Record<string, number>;
  updatedAt: string;
}

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

type Counts = Pick<Stock, "onHand" | "usagePerDay">;
const noCounts = (): Counts => ({ onHand: {}, usagePerDay: {} });
const isEmpty = (c: Counts) =>
  Object.keys(c.onHand).length === 0 && Object.keys(c.usagePerDay).length === 0;

/** Quiet time after the last keystroke before the counts are saved. */
const SAVE_AFTER_MS = 1200;

export function InventoryClient() {
  const [stock, setStock] = useState<Stock | null>(null);
  const [state, setState] = useState<"saved" | "waiting" | "saving" | "failed">("saved");
  const [error, setError] = useState("");
  /* Only what was counted here is sent. Sending every number back put old
   * counts over ones entered on another computer in the meantime. */
  const changed = useRef<Counts>(noCounts());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    fetch("/api/inventory")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setStock)
      .catch(() => setError("Couldn't load stock levels. Reload the page, or sign in again."));
  }, []);

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    if (isEmpty(changed.current)) return;
    const sending = changed.current;
    changed.current = noCounts();
    setState("saving");
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sending),
        // Lets the last counts arrive when the page is being left.
        keepalive: true,
      });
      if (!res.ok) throw new Error(String(res.status));
      setError("");
      setState(isEmpty(changed.current) ? "saved" : "waiting");
    } catch {
      changed.current = {
        onHand: { ...sending.onHand, ...changed.current.onHand },
        usagePerDay: { ...sending.usagePerDay, ...changed.current.usagePerDay },
      };
      setState("failed");
      setError("Couldn't save. Your numbers are still on screen. Press Save counts to try again.");
    }
  }, []);

  // Counting a shelf means walking away from the screen, so nothing waits for
  // a button: counts save themselves, and again on the way out of the page.
  useEffect(() => {
    const flush = () => void save();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [save]);

  const setField = (key: "onHand" | "usagePerDay", id: string, value: number) => {
    setStock((s) => (s ? { ...s, [key]: { ...s[key], [id]: value } } : s));
    changed.current = { ...changed.current, [key]: { ...changed.current[key], [id]: value } };
    setState("waiting");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void save(), SAVE_AFTER_MS);
  };

  /** Per-material derived figures. */
  const rows = useMemo(() => {
    if (!stock) return [];
    return MATERIALS.map((m) => {
      const onHand = stock.onHand[m.id] ?? 0;
      const usage = stock.usagePerDay[m.id] ?? 0;
      const rop = reorderPoint(m, usage);
      const daysLeft = usage > 0 ? Math.floor(onHand / usage) : Infinity;
      const needsOrder = onHand <= rop;
      /* Up to the par level, or past the reorder point when daily use has
       * grown beyond it. Otherwise the list asked for "0 blanks". */
      const target = Math.max(m.parLevel, rop + 1);
      const packsNeeded = needsOrder ? Math.max(1, Math.ceil((target - onHand) / m.packSize)) : 0;
      return {
        m,
        onHand,
        usage,
        rop,
        daysLeft,
        needsOrder,
        packsNeeded,
        orderCost: packsNeeded * m.packPrice,
      };
    });
  }, [stock]);

  /** How many of each product the current stock allows. */
  const buildable = useMemo(() => {
    if (!stock) return [];
    return PRODUCT_BOMS.map((bom) => {
      let limit = Infinity;
      let limiter: Material | null = null;
      for (const line of bom.lines) {
        const m = MATERIALS.find((x) => x.id === line.materialId);
        if (!m || line.qtyPerUnit <= 0) continue;
        const possible = Math.floor((stock.onHand[m.id] ?? 0) / line.qtyPerUnit);
        if (possible < limit) {
          limit = possible;
          limiter = m;
        }
      }
      const cost = bomCost(bom);
      return {
        bom,
        count: Number.isFinite(limit) ? limit : 0,
        limiter,
        cost,
        margin: bom.price - cost,
        perHour: (bom.price - cost) / (bom.buildMinutes / 60),
      };
    }).sort((a, b) => b.perHour - a.perHour);
  }, [stock]);

  const toOrder = rows.filter((r) => r.needsOrder);
  const orderTotal = toOrder.reduce((s, r) => s + r.orderCost, 0);
  const stockValue = rows.reduce((s, r) => s + r.onHand * unitCost(r.m), 0);
  const estCount = MATERIALS.filter((m) => m.estimated).length;

  if (!stock) {
    return (
      <div className="wrap" style={{ padding: "40px 0" }}>
        <p>{error || "Loading stock…"}</p>
      </div>
    );
  }

  return (
    <div className="wrap inv-wrap">
      <div className="inv-bar">
        <div className="inv-stat">
          <span>Stock on hand</span>
          <strong>{money(stockValue)}</strong>
        </div>
        <div className="inv-stat">
          <span>Needs ordering</span>
          <strong className={toOrder.length ? "inv-bad" : "inv-ok"}>
            {toOrder.length} {toOrder.length === 1 ? "item" : "items"}
          </strong>
        </div>
        <div className="inv-stat">
          <span>Cost to restock</span>
          <strong>{money(orderTotal)}</strong>
        </div>
        <div className="inv-stat">
          <span>Prices to verify</span>
          <strong className={estCount ? "inv-warn" : "inv-ok"}>{estCount}</strong>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => void save()}
          disabled={state === "saving" || state === "saved"}
        >
          {state === "saving" ? "Saving…" : state === "saved" ? "Saved" : "Save counts"}
        </button>
      </div>
      {error && <p className="inv-error">{error}</p>}

      <section className="inv-section">
        <h2>Order now</h2>
        <p className="inv-note">
          A material lands here when what&rsquo;s on hand drops to its reorder point —
          lead time multiplied by your daily use, plus the safety buffer. Ordering at this
          moment means the delivery arrives before you run out.
        </p>
        {toOrder.length === 0 ? (
          <p className="inv-empty">
            Nothing to order. Either you&rsquo;re well stocked, or no daily usage is set yet —
            fill in the usage column below and this list fills itself.
          </p>
        ) : (
          <table className="inv-table">
            <thead>
              <tr>
                <th>Material</th>
                <th>On hand</th>
                <th>Reorder at</th>
                <th>Days left</th>
                <th>Order</th>
                <th>Cost</th>
                <th>Supplier</th>
              </tr>
            </thead>
            <tbody>
              {toOrder.map((r) => (
                <tr key={r.m.id}>
                  <td>
                    <div className="lp-bom-mat-cell">
                      {r.m.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img decoding="async" loading="lazy" src={r.m.image} alt={r.m.name} className="lp-bom-thumb" />
                      )}
                      <span>{r.m.name}</span>
                    </div>
                  </td>
                  <td className="inv-bad">
                    {r.onHand} {r.m.unit}
                  </td>
                  <td>{r.rop}</td>
                  <td>{Number.isFinite(r.daysLeft) ? `${r.daysLeft}d` : "—"}</td>
                  <td>
                    {r.m.packSize === 1
                      ? `${r.packsNeeded} ${r.m.unit}`
                      : `${r.packsNeeded} × ${r.m.packSize} ${r.m.unit}`}
                  </td>
                  <td>{money(r.orderCost)}</td>
                  <td>
                    {r.m.supplierUrl ? (
                      <a href={r.m.supplierUrl} target="_blank" rel="noreferrer">
                        {r.m.supplier}
                      </a>
                    ) : (
                      r.m.supplier
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="inv-section">
        <h2>What you can build right now</h2>
        <p className="inv-note">
          Sorted by what each piece pays per hands-on hour. The limiting material is the one
          that runs out first — order that and the number moves.
        </p>
        <table className="inv-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Can build</th>
              <th>Limited by</th>
              <th>Materials</th>
              <th>Price</th>
              <th>Margin</th>
              <th>Per hour</th>
            </tr>
          </thead>
          <tbody>
            {buildable.map((b) => (
              <tr key={b.bom.productSlug}>
                <td>{b.bom.productName}</td>
                <td className={b.count === 0 ? "inv-bad" : b.count < 3 ? "inv-warn" : "inv-ok"}>
                  {b.count}
                </td>
                <td>{b.limiter ? b.limiter.name : "—"}</td>
                <td>{money(b.cost)}</td>
                <td>{money(b.bom.price)}</td>
                <td>{money(b.margin)}</td>
                <td>{money(b.perHour)}/h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="inv-section">
        <h2>All materials</h2>
        <p className="inv-note">
          Count what&rsquo;s on the shelf into <strong>on hand</strong>. Put a rough daily
          figure in <strong>uses/day</strong> — even a guess makes the reorder point work, and
          you can correct it once you know your real rate.
        </p>
        <table className="inv-table inv-table-edit">
          <thead>
            <tr>
              <th>Material</th>
              <th>On hand</th>
              <th>Uses/day</th>
              <th>Reorder at</th>
              <th>Days left</th>
              <th>Unit cost</th>
              <th>Buy as</th>
              <th>Lead</th>
              <th>Supplier</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.m.id} className={r.needsOrder ? "inv-row-bad" : undefined}>
                <td>
                  <div className="lp-bom-mat-cell">
                    {r.m.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img decoding="async" loading="lazy" src={r.m.image} alt={r.m.name} className="lp-bom-thumb" />
                    )}
                    <div>
                      {r.m.name}
                      {r.m.notes && <span className="inv-sub">{r.m.notes}</span>}
                    </div>
                  </div>
                </td>
                <td>
                  <NumberField
                    min={0}
                    step="any"
                    value={r.onHand}
                    aria-label={`${r.m.name} on hand`}
                    onValue={(n) => setField("onHand", r.m.id, n ?? 0)}
                  />
                </td>
                <td>
                  <NumberField
                    min={0}
                    step="any"
                    value={r.usage}
                    aria-label={`${r.m.name} used per day`}
                    onValue={(n) => setField("usagePerDay", r.m.id, n ?? 0)}
                  />
                </td>
                <td>{r.rop}</td>
                <td>{Number.isFinite(r.daysLeft) ? `${r.daysLeft}d` : "—"}</td>
                <td>
                  {money(unitCost(r.m))}
                  {r.m.estimated && (
                    <span className="lp-est" title="Estimated price — not a checked supplier quote">
                      est
                    </span>
                  )}
                </td>
                <td>
                  {r.m.packSize === 1
                    ? money(r.m.packPrice)
                    : `${r.m.packSize} for ${money(r.m.packPrice)}`}
                </td>
                <td>{r.m.leadTimeDays}d</td>
                <td>
                  {r.m.supplierUrl ? (
                    <a href={r.m.supplierUrl} target="_blank" rel="noreferrer">
                      {r.m.supplier}
                    </a>
                  ) : (
                    r.m.supplier
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="inv-foot">
        Prices are the December 2026 supplier figures from the sourcing research — re-check
        before a real purchase order. Stock counts save to <code>.inventory/stock.json</code>.
      </p>
    </div>
  );
}
