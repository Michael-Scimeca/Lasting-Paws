export type WrapPaperId =
  | "charcoal-gold"
  | "kraft-atelier"
  | "cream-cotton"
  | "forest-gold"
  | "charcoal-woodgrain"
  | "stone-vellum";

export type WrapRibbonId = "jute-gold" | "charcoal-gold" | "cream-gold";

export interface WrapPaperOption {
  id: WrapPaperId;
  num: string;
  name: string;
  subtitle: string;
  image: string;
  fallbackColor: string;
  isLight: boolean;
  recommendedRibbon: WrapRibbonId;
}

export interface WrapRibbonOption {
  id: WrapRibbonId;
  label: string;
  strapColor: string;
  strapAccent: string;
  sealBase: string;
  sealRim: string;
  sealHighlight: string;
  tagBg: string;
  tagInk: string;
}

export const WRAP_PAPERS: WrapPaperOption[] = [
  {
    id: "charcoal-gold",
    num: "01",
    name: "Charcoal & Gold Tissue",
    subtitle: "Matte Evening Charcoal cotton paper with delicate antique-gold botanical sprigs & micro paws.",
    image: "/images/wrap-papers/wrap-01-charcoal-gold.jpg",
    fallbackColor: "#1F2321",
    isLight: false,
    recommendedRibbon: "jute-gold",
  },
  {
    id: "kraft-atelier",
    num: "02",
    name: "Workshop Kraft",
    subtitle: "Warm unbleached artisanal woodshop kraft paper with organic fibers — honest & tactile.",
    image: "/images/wrap-papers/wrap-02-kraft-atelier.jpg",
    fallbackColor: "#A98762",
    isLight: true,
    recommendedRibbon: "charcoal-gold",
  },
  {
    id: "cream-cotton",
    num: "03",
    name: "Warm Cream Cotton Rag",
    subtitle: "Thick archival warm cream cotton rag with whisper-light gold wood-ring contours.",
    image: "/images/wrap-papers/wrap-03-cream-cotton.jpg",
    fallbackColor: "#E6DDD0",
    isLight: true,
    recommendedRibbon: "charcoal-gold",
  },
  {
    id: "forest-gold",
    num: "04",
    name: "Deep Forest & Gold Foil",
    subtitle: "Heirloom muted forest-slate paper with fine antique-gold geometric hairline accents.",
    image: "/images/wrap-papers/wrap-04-forest-gold.jpg",
    fallbackColor: "#232E29",
    isLight: false,
    recommendedRibbon: "cream-gold",
  },
  {
    id: "charcoal-woodgrain",
    num: "05",
    name: "Charcoal Woodgrain Washi",
    subtitle: "Matte dark washi printed with our signature gold topographic wood-ring engraving lines.",
    image: "/images/wrap-papers/wrap-05-charcoal-woodgrain.jpg",
    fallbackColor: "#202422",
    isLight: false,
    recommendedRibbon: "jute-gold",
  },
  {
    id: "stone-vellum",
    num: "06",
    name: "Stone Linen Vellum",
    subtitle: "Calm neutral stone-taupe matte paper that makes both dark walnut and pale birch pop.",
    image: "/images/wrap-papers/wrap-06-stone-vellum.jpg",
    fallbackColor: "#464844",
    isLight: false,
    recommendedRibbon: "cream-gold",
  },
];

export const WRAP_RIBBONS: WrapRibbonOption[] = [
  {
    id: "jute-gold",
    label: "Natural Jute Twine + Gold Seal",
    strapColor: "#B79667",
    strapAccent: "#8B6C42",
    sealBase: "#B8924A",
    sealRim: "#8E6D2F",
    sealHighlight: "#E4C782",
    tagBg: "#EDE4D6",
    tagInk: "#1F2321",
  },
  {
    id: "charcoal-gold",
    label: "Charcoal Grosgrain + Gold Seal",
    strapColor: "#262B28",
    strapAccent: "#161917",
    sealBase: "#B8924A",
    sealRim: "#8E6D2F",
    sealHighlight: "#E4C782",
    tagBg: "#1F2321",
    tagInk: "#EDE4D6",
  },
  {
    id: "cream-gold",
    label: "Warm Cream Ribbon + Gold Seal",
    strapColor: "#E5DAC7",
    strapAccent: "#C2B39A",
    sealBase: "#B8924A",
    sealRim: "#8E6D2F",
    sealHighlight: "#E4C782",
    tagBg: "#EDE4D6",
    tagInk: "#1F2321",
  },
];

