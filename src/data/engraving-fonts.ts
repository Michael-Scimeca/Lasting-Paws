/**
 * Engraving typefaces, kept in a plain module so server code (the laser cut
 * file route) can import them without pulling in a client component.
 */

export type EngravingFontGroup = "serif" | "sans" | "cursive" | "boutique";

export type EngravingFontId =
  // Serif
  | "garamond"
  | "playfair"
  | "baskerville"
  | "cinzel"
  | "cormorant"
  | "lora"
  | "merriweather"
  | "bodoni"
  | "raylin"
  | "raylinbold"
  // Sans-Serif
  | "barlow"
  | "montserrat"
  | "josefin"
  | "opensans"
  | "raleway"
  | "poppins"
  | "oswald"
  | "quicksand"
  | "doublecaramelsans"
  | "thickcondensed"
  // Cursive / Script
  | "greatvibes"
  | "dancing"
  | "alexbrush"
  | "allura"
  | "pacifico"
  | "sacramento"
  | "parisienne"
  | "caveat"
  | "buttercreamy"
  | "littlemoments"
  | "doublecaramelscript"
  | "stylishbeautiful"
  | "summerdance"
  | "summerdancealt"
  | "sweetdaisyslant"
  // Boutique & Hand-Cut Display
  | "barnhorse"
  | "summerbreak"
  | "blacksticky"
  | "sugarbakery"
  | "sweetcupcake"
  | "sweetdaisy"
  | "sweetdaisysmooth"
  | "thick"
  | "craftblock";

export interface EngravingFontOption {
  id: EngravingFontId;
  label: string;
  group: EngravingFontGroup;
  familyCss: string;
  uppercase: boolean;
  weight: number;
  letterSpacing: string;
  /** Slight visual size multiplier so tall scripts/delicate faces balance optically. */
  sizeMultiplier?: number;
}

export const ENGRAVING_FONTS: EngravingFontOption[] = [
  // ─── SERIF (8 Classic heirloom memorial styles) ───
  {
    id: "garamond",
    label: "Garamond",
    group: "serif",
    familyCss: "var(--font-eb-garamond), Georgia, serif",
    uppercase: false,
    weight: 600,
    letterSpacing: "0.02em",
  },
  {
    id: "playfair",
    label: "Playfair",
    group: "serif",
    familyCss: "var(--font-playfair-display), Georgia, serif",
    uppercase: false,
    weight: 600,
    letterSpacing: "0.02em",
  },
  {
    id: "baskerville",
    label: "Baskerville",
    group: "serif",
    familyCss: "var(--font-libre-baskerville), Georgia, serif",
    uppercase: false,
    weight: 700,
    letterSpacing: "0.01em",
  },
  {
    id: "cinzel",
    label: "Cinzel",
    group: "serif",
    familyCss: "var(--font-cinzel), Georgia, serif",
    uppercase: true,
    weight: 600,
    letterSpacing: "0.1em",
  },
  {
    id: "cormorant",
    label: "Cormorant",
    group: "serif",
    familyCss: "var(--font-cormorant-garamond), Georgia, serif",
    uppercase: false,
    weight: 600,
    letterSpacing: "0.03em",
    sizeMultiplier: 1.12,
  },
  {
    id: "lora",
    label: "Lora",
    group: "serif",
    familyCss: "var(--font-lora), Georgia, serif",
    uppercase: false,
    weight: 600,
    letterSpacing: "0.02em",
  },
  {
    id: "merriweather",
    label: "Merriweather",
    group: "serif",
    familyCss: "var(--font-merriweather), Georgia, serif",
    uppercase: false,
    weight: 700,
    letterSpacing: "0.01em",
    sizeMultiplier: 0.92,
  },
  {
    id: "bodoni",
    label: "Bodoni",
    group: "serif",
    familyCss: "var(--font-bodoni-moda), Georgia, serif",
    uppercase: false,
    weight: 600,
    letterSpacing: "0.03em",
  },
  {
    id: "raylin",
    label: "Raylin",
    group: "serif",
    familyCss: "'LP Raylin', Georgia, serif",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.06,
  },
  {
    id: "raylinbold",
    label: "Raylin Bold",
    group: "serif",
    familyCss: "'LP Raylin Bold', Georgia, serif",
    uppercase: false,
    weight: 700,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.04,
  },

  // ─── SANS-SERIF (8 Clean modern workshop styles) ───
  {
    id: "barlow",
    label: "Barlow",
    group: "sans",
    familyCss: "var(--display)",
    uppercase: true,
    weight: 800,
    letterSpacing: "0.07em",
  },
  {
    id: "montserrat",
    label: "Montserrat",
    group: "sans",
    familyCss: "var(--font-montserrat), var(--sans)",
    uppercase: true,
    weight: 600,
    letterSpacing: "0.14em",
    sizeMultiplier: 0.92,
  },
  {
    id: "josefin",
    label: "Josefin",
    group: "sans",
    familyCss: "var(--font-josefin-sans), var(--sans)",
    uppercase: true,
    weight: 600,
    letterSpacing: "0.16em",
  },
  {
    id: "opensans",
    label: "Open Sans",
    group: "sans",
    familyCss: "var(--sans)",
    uppercase: false,
    weight: 600,
    letterSpacing: "0.04em",
    sizeMultiplier: 0.95,
  },
  {
    id: "raleway",
    label: "Raleway",
    group: "sans",
    familyCss: "var(--font-raleway), var(--sans)",
    uppercase: true,
    weight: 600,
    letterSpacing: "0.14em",
    sizeMultiplier: 0.94,
  },
  {
    id: "poppins",
    label: "Poppins",
    group: "sans",
    familyCss: "var(--font-poppins), var(--sans)",
    uppercase: false,
    weight: 600,
    letterSpacing: "0.03em",
    sizeMultiplier: 0.94,
  },
  {
    id: "oswald",
    label: "Oswald",
    group: "sans",
    familyCss: "var(--font-oswald), var(--sans)",
    uppercase: true,
    weight: 600,
    letterSpacing: "0.09em",
  },
  {
    id: "quicksand",
    label: "Quicksand",
    group: "sans",
    familyCss: "var(--font-quicksand), var(--sans)",
    uppercase: false,
    weight: 700,
    letterSpacing: "0.04em",
    sizeMultiplier: 0.96,
  },
  {
    id: "doublecaramelsans",
    label: "Double Caramel Sans",
    group: "sans",
    familyCss: "'LP Double Caramel Sans', var(--sans)",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.03em",
    sizeMultiplier: 1.04,
  },
  {
    id: "thickcondensed",
    label: "Thick Condensed",
    group: "sans",
    familyCss: "'LP Thick Condensed', var(--display)",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.03em",
    sizeMultiplier: 1.12,
  },

  // ─── CURSIVE / SCRIPT (8 Calligraphic & handwritten memorial scripts) ───
  {
    id: "greatvibes",
    label: "Great Vibes",
    group: "cursive",
    familyCss: "var(--font-great-vibes), cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.24,
  },
  {
    id: "dancing",
    label: "Dancing Script",
    group: "cursive",
    familyCss: "var(--font-dancing-script), cursive",
    uppercase: false,
    weight: 700,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.18,
  },
  {
    id: "alexbrush",
    label: "Alex Brush",
    group: "cursive",
    familyCss: "var(--font-alex-brush), cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.22,
  },
  {
    id: "allura",
    label: "Allura",
    group: "cursive",
    familyCss: "var(--font-allura), cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.24,
  },
  {
    id: "pacifico",
    label: "Pacifico",
    group: "cursive",
    familyCss: "var(--font-pacifico), cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.06,
  },
  {
    id: "sacramento",
    label: "Sacramento",
    group: "cursive",
    familyCss: "var(--font-sacramento), cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.28,
  },
  {
    id: "parisienne",
    label: "Parisienne",
    group: "cursive",
    familyCss: "var(--font-parisienne), cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.2,
  },
  {
    id: "caveat",
    label: "Caveat",
    group: "cursive",
    familyCss: "var(--font-caveat), cursive",
    uppercase: false,
    weight: 700,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.22,
  },
  {
    id: "buttercreamy",
    label: "Butter Creamy",
    group: "cursive",
    familyCss: "'LP Butter Creamy', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.18,
  },
  {
    id: "littlemoments",
    label: "Little Moments",
    group: "cursive",
    familyCss: "'LP Little Moments', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.18,
  },
  {
    id: "doublecaramelscript",
    label: "Double Caramel Script",
    group: "cursive",
    familyCss: "'LP Double Caramel Script', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.2,
  },
  {
    id: "stylishbeautiful",
    label: "Stylish Beautiful",
    group: "cursive",
    familyCss: "'LP Stylish Beautiful', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.22,
  },
  {
    id: "summerdance",
    label: "Summer Dance",
    group: "cursive",
    familyCss: "'LP Summer Dance', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.18,
  },
  {
    id: "summerdancealt",
    label: "Summer Dance Alt",
    group: "cursive",
    familyCss: "'LP Summer Dance Alt', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.18,
  },
  {
    id: "sweetdaisyslant",
    label: "Sweet Daisy Slant",
    group: "cursive",
    familyCss: "'LP Sweet Daisy Slant', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.12,
  },

  // ─── BOUTIQUE & HAND-CUT DISPLAY (Custom workshop laser & 3D lettering fonts) ───
  {
    id: "barnhorse",
    label: "Barn Horse",
    group: "boutique",
    familyCss: "'LP Barn Horse', var(--display)",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.03em",
    sizeMultiplier: 1.14,
  },
  {
    id: "summerbreak",
    label: "Summer Break",
    group: "boutique",
    familyCss: "'LP Summer Break', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.14,
  },
  {
    id: "blacksticky",
    label: "Black Sticky",
    group: "boutique",
    familyCss: "'LP Black Sticky', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.12,
  },
  {
    id: "sugarbakery",
    label: "Sugar Bakery",
    group: "boutique",
    familyCss: "'LP Sugar Bakery', cursive",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.01em",
    sizeMultiplier: 1.14,
  },
  {
    id: "sweetcupcake",
    label: "Sweet Cupcake",
    group: "boutique",
    familyCss: "'LP Sweet Cupcake', cursive",
    uppercase: false,
    weight: 700,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.08,
  },
  {
    id: "sweetdaisy",
    label: "Sweet Daisy",
    group: "boutique",
    familyCss: "'LP Sweet Daisy', var(--sans)",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.1,
  },
  {
    id: "sweetdaisysmooth",
    label: "Sweet Daisy Smooth",
    group: "boutique",
    familyCss: "'LP Sweet Daisy Smooth', var(--sans)",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.1,
  },
  {
    id: "thick",
    label: "Thick",
    group: "boutique",
    familyCss: "'LP Thick', var(--display)",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.1,
  },
  {
    id: "craftblock",
    label: "Craftblock",
    group: "boutique",
    familyCss: "'LP Craftblock', var(--display)",
    uppercase: false,
    weight: 400,
    letterSpacing: "0.02em",
    sizeMultiplier: 1.0,
  },
];
