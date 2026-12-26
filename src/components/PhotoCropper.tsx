"use client";

import { useCallback, useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { cropToFile } from "@/lib/photoIntake";

const MAX_ZOOM = 4;

interface Props {
  file: File;
  /** 1 for a square plaque opening, 4/5 for a portrait frame, etc. */
  aspect?: number;
  /** Fewest pixels across that still print clearly; the zoom stops there. */
  minWidth?: number;
  onDone: (cropped: File) => void;
  onCancel: () => void;
}

/**
 * Lets the customer frame their own photo before it is engraved.
 *
 * This is not a nicety. A tight crop of the subject is one of the largest factors in how
 * an engraving turns out — the laser has no white ink, so everything that isn't the animal
 * is either burned or bare wood, and a wide shot of a living room becomes a muddy
 * rectangle. Doing it here means the customer chooses what matters in the picture, rather
 * than the workshop guessing at it later for every order.
 *
 * It opens on a centred crop rather than an empty frame, so leaving it alone is a
 * reasonable default and a grieving person is never forced to fiddle.
 */
export function PhotoCropper({ file, aspect = 1, minWidth = 0, onDone, onCancel }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [working, setWorking] = useState(false);
  const [maxZoom, setMaxZoom] = useState(MAX_ZOOM);

  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  const confirm = useCallback(async () => {
    if (!area) return;
    setWorking(true);
    try {
      onDone(await cropToFile(file, area));
    } finally {
      setWorking(false);
    }
  }, [area, file, onDone]);

  if (!url) return null;

  return (
    <div className="lp-crop">
      <div className="lp-crop-stage">
        <Cropper
          image={url}
          crop={crop}
          zoom={zoom}
          maxZoom={maxZoom}
          aspect={aspect}
          onMediaLoaded={({ naturalWidth, naturalHeight }) => {
            const widest = Math.min(naturalWidth, naturalHeight * aspect);
            setMaxZoom(minWidth ? Math.min(MAX_ZOOM, Math.max(1, widest / minWidth)) : MAX_ZOOM);
          }}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
          showGrid
        />
      </div>
      <label className="lp-crop-zoom">
        <span>Zoom</span>
        <input
          type="range"
          min={1}
          max={maxZoom}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom"
        />
      </label>
      <p className="lp-crop-note">
        Drag to position and zoom so their face fills most of the frame. Everything outside
        this box is left off the keepsake.
      </p>
      <div className="lp-crop-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={confirm} disabled={working}>
          {working ? "Cropping…" : "Use this crop"}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={working}>
          Keep the whole photo
        </button>
      </div>
    </div>
  );
}
