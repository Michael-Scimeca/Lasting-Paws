export type PrintWrapCategory = "dogs" | "cats" | "other-pets" | "universal";

export interface PrintWrapPaperDesign {
  id: string;
  num: string;
  name: string;
  category: PrintWrapCategory;
  animalTag: string;
  description: string;
  image: string;
  baseColor: string;
  inkColor: string;
  paperStock: string;
  recommendedFinish: string;
  defaultTileIn: number;
}

export interface PrintSheetPreset {
  id: string;
  label: string;
  widthIn: number;
  heightIn: number;
  dpi: number;
  note: string;
}

export const PRINT_SHEET_PRESETS: PrintSheetPreset[] = [
  {
    id: "20x29",
    label: "20″ × 29″ Boutique Wrap Sheet",
    widthIn: 20,
    heightIn: 29,
    dpi: 200,
    note: "Standard single-sheet gift wrap (fits 8×10, 10×10, and 11×14 keepsake frames cleanly).",
  },
  {
    id: "24x36",
    label: "24″ × 36″ Wide-Format Roll",
    widthIn: 24,
    heightIn: 36,
    dpi: 150,
    note: "Commercial roll / plotter print sheet for oversized shadow boxes & multi-piece gifts.",
  },
  {
    id: "13x19",
    label: "13″ × 19″ Super B Archival",
    widthIn: 13,
    heightIn: 19,
    dpi: 300,
    note: "300 DPI pro desktop inkjet (Canon PRO-300 / Epson P700) for plaques, urns & ornaments.",
  },
  {
    id: "11x17",
    label: "11″ × 17″ Tabloid Workshop Proof",
    widthIn: 11,
    heightIn: 17,
    dpi: 300,
    note: "300 DPI in-house color proof & small keepsake wrap (keychains, paw discs, ornaments).",
  },
  {
    id: "8.5x11",
    label: "8.5″ × 11″ Letter Swatch",
    widthIn: 8.5,
    heightIn: 11,
    dpi: 300,
    note: "300 DPI desk print swatch for color-checking matte charcoal, forest & cream ink density.",
  },
];

export const PRINT_WRAP_PAPERS: PrintWrapPaperDesign[] = [
  // ── DOGS (4) ───────────────────────────────────────────────────────────────
  {
    id: "dog-charcoal-trellis",
    num: "01",
    name: "Evening Charcoal & Gold Dog Paw Trellis",
    category: "dogs",
    animalTag: "Dogs",
    description:
      "Flagship Lasting Paws matte charcoal cotton paper with crisp antique-gold diagonal diamond trellis and classic canine paw prints at every intersection.",
    image: "/images/wrap-papers/print-ready/print-01-dog-charcoal-trellis.png",
    baseColor: "#1F2321",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Natural Jute Twine",
    defaultTileIn: 6,
  },
  {
    id: "dog-forest-botanical",
    num: "02",
    name: "Deep Forest & Gold Dog Paw Botanical",
    category: "dogs",
    animalTag: "Dogs",
    description:
      "Deep pine-slate matte paper pairing small antique-gold dog paw prints with pressed olive and eucalyptus sprigs for a quiet botanical memorial wrap.",
    image: "/images/wrap-papers/print-ready/print-02-dog-forest-botanical.png",
    baseColor: "#202B26",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Warm Cream Ribbon",
    defaultTileIn: 6,
  },
  {
    id: "dog-cream-trail",
    num: "03",
    name: "Archival Cream & Gold Dog Paw Trail",
    category: "dogs",
    animalTag: "Dogs",
    description:
      "Heavy warm cream cotton rag paper printed with gentle diagonal dog paw trails and fine antique-gold pin-dots — ideal for walnut frames.",
    image: "/images/wrap-papers/print-ready/print-03-dog-cream-trail.png",
    baseColor: "#EDE4D6",
    inkColor: "#B8924A",
    paperStock: "80 lb Warm Cotton Rag Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Charcoal Grosgrain",
    defaultTileIn: 6,
  },
  {
    id: "dog-charcoal-woodring",
    num: "04",
    name: "Topographic Wood-Ring & Dog Paw Foil",
    category: "dogs",
    animalTag: "Dogs",
    description:
      "Matte Evening Charcoal sheet echoing Wax Seal #07 with continuous antique-gold wood-grain contour rings punctuated by small canine paw prints.",
    image: "/images/wrap-papers/print-ready/print-04-dog-charcoal-woodring.png",
    baseColor: "#1F2321",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Natural Jute Twine",
    defaultTileIn: 7,
  },

  // ── CATS (4) ───────────────────────────────────────────────────────────────
  {
    id: "cat-charcoal-constellation",
    num: "05",
    name: "Evening Charcoal & Gold Cat Paw Starlight",
    category: "cats",
    animalTag: "Cats",
    description:
      "Matte charcoal archival wrap featuring petite rounded feline paw prints, delicate crescent moons, and fine four-point stars in antique gold.",
    image: "/images/wrap-papers/print-ready/print-05-cat-charcoal-constellation.png",
    baseColor: "#1F2321",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Warm Cream Ribbon",
    defaultTileIn: 6,
  },
  {
    id: "cat-forest-diamond",
    num: "06",
    name: "Deep Forest & Gold Cat Paw Lattice",
    category: "cats",
    animalTag: "Cats",
    description:
      "Deep forest-slate cotton paper with an ultra-fine antique-gold diamond grid and petite dainty cat paw prints centered inside each cell.",
    image: "/images/wrap-papers/print-ready/print-06-cat-forest-diamond.png",
    baseColor: "#202B26",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Warm Cream Ribbon",
    defaultTileIn: 6,
  },
  {
    id: "cat-cream-fern",
    num: "07",
    name: "Archival Cream & Gold Cat Paw Fern",
    category: "cats",
    animalTag: "Cats",
    description:
      "Warm cream cotton rag paper printed with petite antique-gold cat paw prints and airy pressed botanical fern fronds for a calm heritage look.",
    image: "/images/wrap-papers/print-ready/print-07-cat-cream-fern.png",
    baseColor: "#EDE4D6",
    inkColor: "#B8924A",
    paperStock: "80 lb Warm Cotton Rag Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Charcoal Grosgrain",
    defaultTileIn: 6,
  },
  {
    id: "cat-sage-scatter",
    num: "08",
    name: "Muted Sage & Champagne Cat Paw Scatter",
    category: "cats",
    animalTag: "Cats",
    description:
      "Soft archival sage matte wrap dusted with champagne-gold petite cat paw prints, whisper-small hearts, and four-point memorial sparkles.",
    image: "/images/wrap-papers/print-ready/print-08-cat-sage-scatter.png",
    baseColor: "#3D4741",
    inkColor: "#C7A666",
    paperStock: "70 lb Uncoated Matte Linen Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Warm Cream Ribbon",
    defaultTileIn: 6,
  },

  // ── HORSES, BIRDS & SMALL PETS (3) ─────────────────────────────────────────
  {
    id: "horse-charcoal-hoof-laurel",
    num: "09",
    name: "Evening Charcoal Equine Hoof & Laurel",
    category: "other-pets",
    animalTag: "Horses",
    description:
      "Dignified equestrian memorial wrap in matte Evening Charcoal with antique-gold minimalist horseshoes, equine hoofprints, and olive laurel sprigs.",
    image: "/images/wrap-papers/print-ready/print-09-horse-charcoal-hoof-laurel.png",
    baseColor: "#1F2321",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Natural Jute Twine",
    defaultTileIn: 6,
  },
  {
    id: "bird-cream-feathers",
    num: "10",
    name: "Archival Cream Songbird Feather & Track",
    category: "other-pets",
    animalTag: "Birds",
    description:
      "Warm cotton rag paper printed with fine-line drifting songbird feathers, tiny bird footprints, and subtle antique-gold starlight dots.",
    image: "/images/wrap-papers/print-ready/print-10-bird-cream-feathers.png",
    baseColor: "#EDE4D6",
    inkColor: "#B8924A",
    paperStock: "80 lb Warm Cotton Rag Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Natural Jute Twine",
    defaultTileIn: 6,
  },
  {
    id: "small-pet-sage-tracks",
    num: "11",
    name: "Muted Sage Rabbit & Small-Pet Meadow",
    category: "other-pets",
    animalTag: "Rabbits & Small Pets",
    description:
      "Archival sage linen paper featuring delicate tiny rabbit and small-pet paw tracks nestled among wild clover leaves and chamomile sprigs in soft gold.",
    image: "/images/wrap-papers/print-ready/print-11-small-pet-sage-tracks.png",
    baseColor: "#3B453F",
    inkColor: "#C5A362",
    paperStock: "70 lb Uncoated Matte Linen Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Warm Cream Ribbon",
    defaultTileIn: 6,
  },

  // ── UNIVERSAL / ALL ANIMALS (4) ────────────────────────────────────────────
  {
    id: "universal-charcoal-animals",
    num: "12",
    name: "Evening Charcoal & Gold Vector All-Pets",
    category: "universal",
    animalTag: "All Animals",
    description:
      "Matte Evening Charcoal paper printed in crisp single-line antique gold with sitting dogs, curled cats, horses, rabbits, songbirds, paw prints, and tiny hearts.",
    image: "/images/wrap-papers/print-ready/print-12-universal-charcoal-animals.png",
    baseColor: "#1F2321",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Natural Jute Twine",
    defaultTileIn: 6,
  },
  {
    id: "universal-cream-pet-icons",
    num: "13",
    name: "Archival Cream & Gold Vector Pet Keepsakes",
    category: "universal",
    animalTag: "All Animals",
    description:
      "Warm cotton rag paper printed with crisp antique-gold line-vector sleeping dogs & cats, dog & cat paw prints, winged halo paws, bones, collars with heart tags, and hearts.",
    image: "/images/wrap-papers/print-ready/print-13-universal-cream-pet-icons.png",
    baseColor: "#EDE4D6",
    inkColor: "#B8924A",
    paperStock: "80 lb Warm Cotton Rag Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Charcoal Grosgrain",
    defaultTileIn: 6,
  },
  {
    id: "universal-forest-tracks",
    num: "14",
    name: "Deep Forest & Gold Animal Tracks & Profiles",
    category: "universal",
    animalTag: "All Animals",
    description:
      "Deep forest-slate matte paper printed with fine-line antique-gold dog & cat paws, horseshoes, rabbit tracks, and bird footprints paired with vector dog, cat, rabbit, and bird profiles.",
    image: "/images/wrap-papers/print-ready/print-14-universal-forest-tracks.png",
    baseColor: "#202B26",
    inkColor: "#B8924A",
    paperStock: "70 lb Uncoated Matte Archival Text",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Warm Cream Ribbon",
    defaultTileIn: 6,
  },
  {
    id: "universal-kraft-sleeping-pets",
    num: "15",
    name: "Natural Linen Kraft Line-Art Sleeping Pets",
    category: "universal",
    animalTag: "All Animals",
    description:
      "Unbleached archival linen-kraft paper printed in Evening Charcoal & antique gold with curled sleeping dogs & cats beneath delicate gold halos, rabbits, birds, paws, and hearts.",
    image: "/images/wrap-papers/print-ready/print-15-universal-kraft-sleeping-pets.png",
    baseColor: "#C8B79E",
    inkColor: "#1F2321",
    paperStock: "70 lb Unbleached Linen Kraft",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Charcoal Grosgrain",
    defaultTileIn: 6,
  },
  {
    id: "signature-charcoal-woodgrain-washi",
    num: "16",
    name: "Signature Charcoal Woodgrain Washi (House Wrap)",
    category: "universal",
    animalTag: "Signature House",
    description:
      "Exact print-ready match to our studio workbench paper — fibrous matte Evening Charcoal washi printed with whisper-fine weathered antique-gold topographic wood-ring contours.",
    image: "/images/wrap-papers/print-ready/print-16-signature-charcoal-woodgrain-washi.png",
    baseColor: "#202422",
    inkColor: "#8E7442",
    paperStock: "70 lb Uncoated Fibrous Charcoal Washi",
    recommendedFinish: "Wax Seal #07 (Antique Gold) · Natural Jute Twine",
    defaultTileIn: 7,
  },
];
