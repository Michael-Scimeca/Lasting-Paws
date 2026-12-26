"use client";

import { useState } from "react";
import { engravableNote } from "@/lib/engravingText";
import {
  ModularFrameBuilder,
  useModularFrameRuntime,
  type ModularFrameConfig,
} from "./ModularFrameBuilder";
import type { AdminOrderItem, AdminOrderRecord } from "@/lib/admin/store";

interface Props {
  folder: string;
  index: number;
  item: AdminOrderItem;
  onSaved: (order: AdminOrderRecord) => void;
}

/**
 * Letting the workshop straighten a piece before it is cut.
 *
 * Customers arrange these on a phone, with a thumb, at a bad moment. A paw two
 * millimetres off centre or a vial that crowds the lettering is worth fixing,
 * and up to now the only options were to cut it as-is or to email and ask.
 *
 * It is the real builder, not a second editor built for the admin. A separate
 * one would be a second implementation of the layout, and the first time the
 * two disagreed the bench would be cutting from a picture that no longer
 * matched the file. The same component the customer used is loaded with what
 * they made.
 *
 * What the customer approved is kept. This is somebody's memorial and they
 * agreed to a particular arrangement, so a change can always be undone and the
 * fact that the workshop made one is recorded rather than silently replacing
 * their version.
 */
export function AdminBuildEditor({ folder, index, item, onSaved }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ModularFrameConfig | null>(null);
  const [busy, setBusy] = useState<null | "saving" | "reverting">(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"builder" | "photo">("builder");
  const runtime = useModularFrameRuntime();

  const config = item.frameConfig;
  if (!config) return null;

  const adjusted = Boolean(item.buildAdjustedAt);

  const send = async (body: Record<string, unknown>, what: "saving" | "reverting") => {
    setBusy(what);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(folder)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        setError(detail?.error ?? `The order could not be saved (${res.status}).`);
        return;
      }
      const data = await res.json();
      onSaved(data.order as AdminOrderRecord);
      setOpen(false);
      setDraft(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  if (!open) {
    return (
      <div className="lp-admin-buildedit-bar">
        <button
          type="button"
          className="lp-admin-mini-btn"
          onClick={() => {
            setDraft(config);
            setOpen(true);
          }}
        >
          Adjust build
        </button>
        {adjusted && (
          <>
            <span className="lp-admin-buildedit-flag">
              Changed by the workshop on{" "}
              {new Date(item.buildAdjustedAt as string).toLocaleString()}
            </span>
            <button
              type="button"
              className="lp-admin-mini-btn"
              disabled={busy !== null}
              onClick={() => void send({ itemBuild: { index, revert: true } }, "reverting")}
            >
              {busy === "reverting" ? "Reverting…" : "Revert to the customer's"}
            </button>
          </>
        )}
        {error && <span className="lp-cut-warn">{error}</span>}
      </div>
    );
  }

  return (
    <div className="lp-admin-buildedit">
      <p className="lp-cut-note">
        This is the customer&rsquo;s own arrangement. Anything changed here is what gets cut —
        the cut file, the positions table and the printed template all follow it.
      </p>

      <ModularFrameBuilder
        productSlug={item.productSlug ?? ""}
        productName={item.productName}
        studioImage={item.image ?? ""}
        studioAlt={item.productName}
        petName={item.personalization?.petName ?? ""}
        dates={item.personalization?.dates ?? ""}
        engravingNote={engravableNote(item.personalization?.engravingNote)}
        dimensions={item.frameDimensions}
        config={draft ?? config}
        onChange={setDraft}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        runtime={runtime}
      />

      {error && <p className="lp-cut-warn">{error}</p>}

      <div className="lp-cut-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={busy !== null || !draft}
          onClick={() => {
            // Measured again: the lettering sits somewhere else after a change,
            // and the cut file follows the measurements.
            const placedMm = runtime.measureRef.current?.() ?? undefined;
            void send(
              { itemBuild: { index, frameConfig: { ...draft, placedMm } } },
              "saving"
            );
          }}
        >
          {busy === "saving" ? "Saving…" : "Save to this order"}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={busy !== null}
          onClick={() => {
            setOpen(false);
            setDraft(null);
            setError(null);
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
