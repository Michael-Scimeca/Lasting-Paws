import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";
import type { StudioConfig } from "./studioConfig";

/**
 * The design a customer is in the middle of, kept on their own device.
 *
 * People build these over an evening and more than one sitting. A reload, a
 * trip to another page or "Save for later" used to bring back an empty form.
 * One design per product, and the photo sits beside it in the browser's file
 * store (see bagPhotos).
 */
export interface DesignDraft {
  variantId: string;
  addons: string[];
  petName: string;
  dates: string;
  engravingNote: string;
  pawMeasurement: string;
  frameConfig?: ModularFrameConfig;
  studioConfig?: StudioConfig;
  wrapPaperId?: string;
  savedAt: string;
}

const PREFIX = "lp_design_v1:";
/** After this long it is somebody's old idea, not work in progress. */
const MAX_AGE_MS = 60 * 24 * 60 * 60 * 1000;

export function readDraft(slug: string): DesignDraft | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + slug);
    if (!raw) return null;
    const draft = JSON.parse(raw) as DesignDraft;
    if (Date.now() - Date.parse(draft.savedAt) > MAX_AGE_MS) {
      window.localStorage.removeItem(PREFIX + slug);
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

export function writeDraft(slug: string, draft: Omit<DesignDraft, "savedAt">): void {
  try {
    window.localStorage.setItem(
      PREFIX + slug,
      JSON.stringify({ ...draft, savedAt: new Date().toISOString() })
    );
  } catch {
    // Storage is full or switched off. The page still works, it just forgets.
  }
}

export function clearDraft(slug: string): void {
  try {
    window.localStorage.removeItem(PREFIX + slug);
  } catch {
    // Nothing was kept.
  }
}
