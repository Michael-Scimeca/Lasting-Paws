import { cleanText } from "@/lib/orderItems";

/**
 * Details a customer asked this browser to remember, to fill in the next order.
 * They stay on the device. Nothing is sent until an order is placed.
 */
export interface SavedProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  clinic: string;
}

export const EMPTY_PROFILE: SavedProfile = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  clinic: "",
};

const KEY = "lp_profile_v1";

export function readProfile(): SavedProfile {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Record<string, unknown> | null;
    if (!raw || typeof raw !== "object") return EMPTY_PROFILE;
    return Object.fromEntries(
      Object.keys(EMPTY_PROFILE).map((k) => [k, cleanText(raw[k], 300)]),
    ) as unknown as SavedProfile;
  } catch {
    return EMPTY_PROFILE;
  }
}

/** False when the browser wouldn't keep it (private window, storage full). */
export function saveProfile(profile: SavedProfile): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}
