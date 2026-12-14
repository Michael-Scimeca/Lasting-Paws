/**
 * Packaging bill of materials and the inserts that go in the box.
 *
 * Prices checked against supplier product pages in December 2026. Uline model
 * numbers are exact — search the SKU and the page comes straight up. Anything
 * marked estimated has not been sourced to a published price yet.
 */

export interface SupplyLine {
  item: string;
  supplier: string;
  sku?: string;
  /** How it is sold. */
  pack: string;
  packPrice: string;
  /** Cost attributed to one order. */
  perOrder: string;
  usedIn: string;
  /** False when the figure is still an estimate rather than a published price. */
  sourced: boolean;
  note?: string;
}

export const SUPPLY_LINES: SupplyLine[] = [
  {
    item: "14×12×4″ corrugated box, 200 lb test",
    supplier: "Uline",
    sku: "S-4695",
    pack: "Bundle of 25",
    packPrice: "$1.47 ea (25) → $1.05 ea (1,000+)",
    perOrder: "$1.47",
    usedIn: "Keepsake Case, large frames",
    sourced: true,
    note: "UCanPack has the same size 32 ECT at $1.26 ea in a 25 bundle if you want cheaper.",
  },
  {
    item: "Honeycomb paper cushioning, 12″ × 1,400′",
    supplier: "Uline",
    sku: "S-26409",
    pack: "1 roll (expanded measure)",
    packPrice: "$135 (1) · $125 (3) · $115 (6+)",
    perOrder: "≈$0.39",
    usedIn: "Every fragile order",
    sourced: true,
    note: "At roughly 4 ft per case, one roll covers about 350 orders.",
  },
  {
    item: "Kraft cushion wrap, 12″ × 250′ (5-ply indented)",
    supplier: "Uline",
    sku: "S-1556",
    pack: "1 roll",
    packPrice: "$46–$49 per roll",
    perOrder: "≈$0.25",
    usedIn: "Sharp-edged pieces, slate",
    sourced: true,
    note: "Alternative to honeycomb where you want a flat wrap rather than a stretch wrap.",
  },
  {
    item: "Water-activated kraft gummed tape, 3″ × 600′",
    supplier: "Uline",
    sku: "S-212",
    pack: "Case of 10 rolls",
    packPrice: "$101 (1 case) → $91 (10+)",
    perOrder: "≈$0.03",
    usedIn: "Every outer box",
    sourced: true,
    note: "Needs a water-activated tape dispenser — budget for that once.",
  },
  {
    item: "Glassine sheets, 12 × 12″ (acid-free)",
    supplier: "Uline",
    sku: "S-19307",
    pack: "500 sheets",
    packPrice: "$25 (1) · $24 (3) · $23 (5+)",
    perOrder: "$0.05",
    usedIn: "Over glass, slate faces, photos",
    sourced: true,
    note: "24×36″ (S-19308) is $142 per 500 if you need to wrap a whole large plaque.",
  },
  {
    item: "Corrugated frame corner protectors (up to 1″)",
    supplier: "Uline",
    sku: "S-8474",
    pack: "Carton of 400",
    packPrice: "$45 (1) · $42 (3+)",
    perOrder: "≈$0.45",
    usedIn: "Slate, framed pieces — 4 per order",
    sourced: true,
    note: "Edge shock is what breaks slate, not face pressure. Do not skip these.",
  },
  {
    item: "Kraft crinkle paper fill, 10 lb",
    supplier: "Uline",
    sku: "S-6118",
    pack: "10 lb carton (2.3 cu ft)",
    packPrice: "$40 (1) · $38 (5) · $36 (10+)",
    perOrder: "≈$0.55",
    usedIn: "Bed and top pad on larger boxes",
    sourced: true,
    note: "Monster crinkle (S-25477, $47) is thicker if a piece is heavy.",
  },
  {
    item: "4×5″ cotton muslin drawstring pouch",
    supplier: "BagsGeek / DiscountMugs / Ruixing",
    pack: "100 count typical, MOQ 100–500",
    packPrice: "$0.29–$2.04 ea depending on source and printing",
    perOrder: "$0.30–$1.00",
    usedIn: "Ornaments, keychains, tags, cuffs",
    sourced: true,
    note: "Blank is cheap; a printed logo roughly doubles it. A rubber stamp and gold ink on a blank pouch costs far less and looks more handmade.",
  },
  {
    item: "Acid-free cream tissue paper, 20 × 30″",
    supplier: "Nashville Wraps / Noissue",
    pack: "Ream",
    packPrice: "Not yet sourced",
    perOrder: "≈$0.14 (2 sheets)",
    usedIn: "Every order",
    sourced: false,
  },
  {
    item: "7×7×3″ matte charcoal rigid gift box",
    supplier: "Nashville Wraps / Packlane",
    pack: "Varies",
    packPrice: "Not yet sourced",
    perOrder: "≈$2.15",
    usedIn: "Fur boxes, whisker boxes, vials",
    sourced: false,
    note: "The one line worth a real quote — it is the biggest single cost in the small-box tier.",
  },
  {
    item: "5×7″ cream cotton care & sympathy card",
    supplier: "Local Illinois printer / Moo",
    pack: "250–500 run",
    packPrice: "Not yet sourced",
    perOrder: "≈$0.32",
    usedIn: "Every order",
    sourced: false,
  },
  {
    item: "Antique-gold wax paw seal",
    supplier: "Brass stamp + sealing wax",
    pack: "One-time stamp, then wax sticks",
    packPrice: "Not yet sourced",
    perOrder: "≈$0.22",
    usedIn: "Signature tier",
    sourced: false,
  },
  {
    item: "Jute twine, natural",
    supplier: "Uline / craft supply",
    pack: "Cone",
    packPrice: "Not yet sourced",
    perOrder: "≈$0.04",
    usedIn: "Signature tier card tie",
    sourced: false,
  },
  {
    item: "6×9″ rigid stay-flat kraft mailer",
    supplier: "Uline / UCanPack",
    pack: "Case",
    packPrice: "Not yet sourced",
    perOrder: "≈$0.55",
    usedIn: "Ornaments, tags, bookmarks",
    sourced: false,
  },
];

export const SUPPLY_NOTES = [
  "Uline ships from Pleasant Prairie, WI — about 60 miles from Schaumburg, so most orders land next day and freight is cheap.",
  "Uline prices drop hard at volume but the jump is rarely worth it below about 500 orders a year. Buy at the 25–100 tier until the volume is real.",
  "One-time equipment, not per order: a water-activated tape dispenser, a brass wax seal stamp, and a rubber stamp for the pouches.",
  "Four lines above still need a real quote — the rigid charcoal box is the one that actually moves the number.",
];

/* ------------------------------------------------------------------ */

export interface BoxInsert {
  name: string;
  purpose: string;
  cost: string;
  copy?: string;
  why: string;
}

/**
 * What goes in the box beyond the piece itself. The brief here is narrow:
 * a grieving family must never feel sold to, so every insert has to be
 * useful or kind first, and only incidentally bring them back.
 */
export const BOX_INSERTS: BoxInsert[] = [
  {
    name: "The care card",
    purpose: "How to look after this material",
    cost: "≈$0.32",
    copy:
      "Walnut and maple darken a little with light. A dry cloth is all it needs. If it ever looks tired, a drop of mineral oil brings it back.",
    why: "Useful on its own, and it is the card that stays in the drawer with the piece. Put the website on it and nothing else.",
  },
  {
    name: "The file card — your engraving is kept",
    purpose: "Removes every barrier to a second order",
    cost: "Printed on the care card, $0",
    copy:
      "We keep your layout on file under their name. If anyone else in the family would like the same piece, or you ever want something to match it, you do not have to explain any of it again — just write to us and we will send a proof.",
    why:
      "The single strongest repeat driver you have. A sibling, a parent, a grown child who also lost that dog — the second order needs no proof cycle and no retelling. That is the real friction, not price.",
  },
  {
    name: "The first-year card",
    purpose: "Brings them back in December",
    cost: "≈$0.18",
    copy:
      "Some families mark the first Christmas with an ornament, and some would rather not. Either is right. If you would like one, we will have your engraving ready.",
    why:
      "Ornaments are your seasonal product and the anniversary is a real moment. Framing it as 'either is right' is what keeps it from reading as a sales pitch.",
  },
  {
    name: "The one to pass on",
    purpose: "Referral, without asking for one",
    cost: "≈$0.15",
    copy:
      "If someone you know is about to go through this, there is a free guide on our site about what can still be kept — prints, fur, photographs — and some of it can only be done on the day. Pass this card on if it would help them. There is nothing to buy on it.",
    why:
      "Grieving people know other grieving people, and the guide is genuinely free. This is referral marketing that costs them nothing to hand over and asks nothing of them.",
  },
  {
    name: "A handwritten line, by you",
    purpose: "The thing no competitor can copy",
    cost: "$0 and two minutes",
    copy: "Their name, written by hand. Nothing more than a sentence.",
    why:
      "Every drop-shipper can match the box. None of them will write the dog's name by hand. This is what gets photographed and posted, and it is what people mention in reviews.",
  },
  {
    name: "Return of what they sent",
    purpose: "Trust, and it is already promised",
    cost: "$0 — an envelope",
    copy:
      "The rest of the fur you sent is in the small envelope. We only used a little. The clay print came back exactly as it arrived.",
    why:
      "Your terms already promise this. Making it visible in the box is what turns a policy into the thing they tell people about.",
  },
];

export const INSERT_PRINCIPLE =
  "A grieving family must never feel sold to. Every insert is useful or kind first — the repeat order is a side effect of being the person who handled it well, not of a discount code.";

export const INSERT_ANTIPATTERNS = [
  "A discount code for their next order. There is no good next order to wish for, and it reads as ghoulish.",
  "A review request printed on a card that is all about reviews. Ask once, by hand, in a sentence.",
  "A catalogue of everything else you sell.",
  "Anything with urgency, a deadline, or a QR code labelled 'scan to save'.",
  "Logos on the outer box. The delivery should be discreet — a neighbour should not be able to read what it is.",
];
