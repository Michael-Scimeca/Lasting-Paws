import { CATALOG_PRODUCTS, type CatalogProduct } from "./catalog";

export type SpeciesKey = "dogs" | "cats" | "horses" | "small-pets";

export interface SpeciesMeta {
  key: SpeciesKey;
  label: string;
  /** Used in headings: "keepsakes for <noun>". */
  noun: string;
  intro: string;
  /** What changes for this animal, said plainly. */
  note: string;
}

export const SPECIES: SpeciesMeta[] = [
  {
    key: "dogs",
    label: "Dogs",
    noun: "a dog",
    intro:
      "Most of what we make started with a dog: a collar with nowhere to hang, a clay print still in the paper bag it came home in.",
    note:
      "Big paws sometimes take two clay patties, so the recess is cut to your clinic's disc rather than a standard size.",
  },
  {
    key: "cats",
    label: "Cats",
    noun: "a cat",
    intro:
      "Cats leave smaller things behind — whiskers on a windowsill, a collar that barely weighs anything, a nose print rather than a paw.",
    note:
      "Shed whiskers are worth keeping. We make a slim box built for them, and we engrave from a close-up nose photo when a paw print was never taken.",
  },
  {
    key: "horses",
    label: "Horses",
    noun: "a horse",
    intro:
      "A horse leaves a halter, a shoe, a hank of tail hair, and a hoof too large for anything made for a dog.",
    note:
      "Tail and mane hair behaves differently from fur — send more than you think, and we will seal what we use behind glass and return the rest.",
  },
  {
    key: "small-pets",
    label: "Rabbits, birds & small pets",
    noun: "a small pet",
    intro:
      "Rabbits, guinea pigs, rats, birds and ferrets are grieved exactly as hard, and are served badly by a market built around dogs.",
    note:
      "There is often no collar and no clay print — a photograph and their name is enough for most of what we make.",
  },
];

export function getSpecies(key: string): SpeciesMeta | undefined {
  return SPECIES.find((s) => s.key === key);
}

/**
 * Pieces that only suit certain animals. Anything not listed here suits all of
 * them — most of what the workshop makes is about a name and a photograph.
 */
const SPECIES_ONLY: Record<string, SpeciesKey[]> = {
  "cat-whisker-box": ["cats"],
  // A collar or tag presumes something a horse or a bird doesn't wear.
  "collar-holder-board": ["dogs", "cats"],
  "photo-collar-frame": ["dogs", "cats"],
  "collar-tag-keychain": ["dogs", "cats"],
  "collar-tag-valet-tray": ["dogs", "cats"],
  "large-memory-chest": ["dogs", "cats"],
  "slotted-collar-vial-frame": ["dogs", "cats"],
  "scrabble-tile-shadow-box": ["dogs", "cats"],
  "laser-cut-keepsake-shadow-box": ["dogs", "cats"],
  "scallop-photo-clay-collar-frame": ["dogs", "cats"],
  "hinged-glass-memorial-cabinet": ["dogs", "cats"],
  // Made around a paw or a nose print. A hoof is neither, and is too big.
  "paw-print-frame": ["dogs", "cats", "small-pets"],
  "twin-paw-dual-photo-frame": ["dogs", "cats", "small-pets"],
  "desktop-photo-paw-easel": ["dogs", "cats", "small-pets"],
  "actual-ink-paw-tag": ["dogs", "cats", "small-pets"],
  "paw-fur-window": ["dogs", "cats", "small-pets"],
  "nose-print-disc": ["dogs", "cats", "small-pets"],
  // Breed silhouettes are only drawn for dogs and cats today.
  "silhouette-wall-sign": ["dogs", "cats"],
  "window-suncatcher": ["dogs", "cats"],
  "breed-silhouette-fur-window": ["dogs", "cats"],
};

export function suitsSpecies(slug: string, species: SpeciesKey): boolean {
  const only = SPECIES_ONLY[slug];
  return !only || only.includes(species);
}

export function getProductsForSpecies(species: SpeciesKey): CatalogProduct[] {
  return CATALOG_PRODUCTS.filter((p) => suitsSpecies(p.slug, species));
}
