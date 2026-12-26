"use client";

import { useState } from "react";
import { intakePhoto } from "@/lib/photoIntake";
import { checkEngravingDimensions, isAllowedUploadType, MAX_FILE_BYTES } from "@/lib/uploadValidation";

/** One plain file picker for the photo that goes in, or on, the piece. */
export function PetPhotoField({
  file,
  onChange,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  const [note, setNote] = useState<string | null>(null);

  const take = async (picked: File) => {
    if (!isAllowedUploadType(picked.name, picked.type) || /\.pdf$/i.test(picked.name)) {
      setNote("That file isn't a picture. Please pick a JPEG, PNG, WebP or HEIC photo.");
      return;
    }
    setNote("Preparing your photo…");
    try {
      const intake = await intakePhoto(picked);
      URL.revokeObjectURL(intake.previewUrl);
      const size = checkEngravingDimensions(intake.width, intake.height);
      if (!size.ok) {
        setNote(`That photo is ${size.reason}`);
        return;
      }
      if (intake.file.size > MAX_FILE_BYTES) {
        setNote("That photo is over 12 MB even after resizing. Please pick a smaller one.");
        return;
      }
      setNote(intake.notes.join(" ") || null);
      onChange(intake.file);
    } catch {
      setNote("We couldn't read that photo. Please try a JPEG or PNG.");
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <label className="lp-field">
        <span>Their photo (optional, you can also send it later)</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            // Cleared so that picking the same photo again counts as a new choice.
            e.target.value = "";
            if (picked) void take(picked);
          }}
        />
      </label>
      {file && (
        <p className="lp-upload-hint" role="status">
          Added: {file.name}{" "}
          <button type="button" className="lp-test-clear-btn" onClick={() => onChange(null)}>
            Remove photo
          </button>
        </p>
      )}
      {note && (
        <p className="lp-upload-hint" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
