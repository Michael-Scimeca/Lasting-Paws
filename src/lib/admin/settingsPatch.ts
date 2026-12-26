import type { AdminSettings } from "./store";

type Patch = Record<string, unknown> & { productOverrides?: Record<string, unknown> };

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * What has been edited since the settings were last loaded.
 *
 * Only this is sent when saving. Sending every setting put back whatever had
 * been changed from another tab, or on another computer, in the meantime.
 */
export function settingsPatch(saved: AdminSettings, draft: AdminSettings): Patch {
  const patch: Patch = {};
  for (const key of Object.keys(draft) as (keyof AdminSettings)[]) {
    if (key === "updatedAt" || key === "productOverrides") continue;
    if (!same(saved[key], draft[key])) patch[key] = draft[key];
  }
  const products: Record<string, unknown> = {};
  for (const slug of new Set([...Object.keys(saved.productOverrides), ...Object.keys(draft.productOverrides)])) {
    if (!same(saved.productOverrides[slug], draft.productOverrides[slug])) {
      products[slug] = draft.productOverrides[slug] ?? null;
    }
  }
  if (Object.keys(products).length > 0) patch.productOverrides = products;
  return patch;
}

/** Fresh settings from the server with the edits not saved yet kept on top. */
export function rebaseSettings(
  fresh: AdminSettings,
  saved: AdminSettings,
  draft: AdminSettings,
): AdminSettings {
  const { productOverrides, ...fields } = settingsPatch(saved, draft);
  const products = { ...fresh.productOverrides };
  for (const [slug, ov] of Object.entries(productOverrides ?? {})) {
    if (ov === null) delete products[slug];
    else products[slug] = ov as AdminSettings["productOverrides"][string];
  }
  return { ...fresh, ...(fields as Partial<AdminSettings>), productOverrides: products };
}
