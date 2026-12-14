"use client";

/**
 * Settings you found yourself, kept in the browser.
 *
 * The published material tables cover 34 materials for a 10W diode and none of them is
 * slate, and they carry no photo-engraving settings at all for this class of machine —
 * every image-mode preset in the library belongs to a different brand of laser. So the
 * numbers that actually matter here are the ones found on scrap with the test grid, and
 * they need somewhere to live.
 *
 * localStorage, deliberately: these belong to the bench, not to an order, and writing them
 * to the server would mean a migration and an API for something only one person uses on
 * one machine. If this ever needs to follow him to another computer, it moves to the admin
 * store — the shape below is already the shape that would go in a column.
 */

const KEY = "lp.ray5.presets.v1";

export interface CustomPreset {
  id: string;
  /** What it was found on, in his words: "3mm birch ply, matte". */
  material: string;
  operation: "engrave" | "cut" | "image";
  speed: number;
  power: number;
  passes: number;
  /** Set for image presets: the line density the tile was burned at. */
  dpi?: number;
  note?: string;
  savedAt: string;
}

function read(): CustomPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomPreset[]) : [];
  } catch {
    // A corrupt or unavailable store must never stop a job from compiling.
    return [];
  }
}

function write(all: CustomPreset[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private browsing, quota, disabled storage — not worth failing a burn over */
  }
}

export const customPresets = {
  all: read,
  forOperation(op: CustomPreset["operation"]): CustomPreset[] {
    return read().filter((p) => p.operation === op);
  },
  byId(id: string): CustomPreset | undefined {
    return read().find((p) => p.id === id);
  },
  add(preset: Omit<CustomPreset, "id" | "savedAt">): CustomPreset {
    const full: CustomPreset = {
      ...preset,
      id: `own-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
    };
    write([full, ...read()]);
    return full;
  },
  remove(id: string): void {
    write(read().filter((p) => p.id !== id));
  },
};
