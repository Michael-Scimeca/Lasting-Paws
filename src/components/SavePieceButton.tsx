"use client";

import { useEffect, useState } from "react";
import { isSaved, togglePiece } from "@/lib/savedPieces";

interface Props {
  slug: string;
  name: string;
  image: string;
  className?: string;
}

/** Save a piece without buying it — no account, no email, no pressure. */
export function SavePieceButton({ slug, name, image, className }: Props) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSaved(isSaved(slug));
    setReady(true);
  }, [slug]);

  return (
    <button
      type="button"
      className={className ?? "btn btn-ghost btn-sm"}
      aria-pressed={ready ? saved : undefined}
      onClick={() => setSaved(togglePiece({ slug, name, image }))}
    >
      {saved ? "Saved — it will be here ✓" : "Save for later"}
    </button>
  );
}
