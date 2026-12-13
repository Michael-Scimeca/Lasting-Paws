export interface KeepsakeProduct {
  id: string;
  name: string;
  image: string;
  alt: string;
  description: string;
  meta: string;
  materials: string;
  price: string;
  schemaPrice: string;
  row: 1 | 2;
}

export const KEEPSAKES: KeepsakeProduct[] = [
  {
    id: "fur-keepsake-box",
    name: "Fur keepsake box",
    image: "/images/fur-keepsake-box.webp",
    alt: "Pale birch wood fur keepsake box with a glass window holding a lock of fur and a dog portrait with Sadie engraved on the lid",
    description:
      "A lidded box with a window. The fur sits behind glass where you can see it, their photo and name on the lid.",
    meta: "4×4″ or 5×5″",
    materials:
      "1/4″ solid Baltic birch (or optional American black walnut), 1/8″ clear picture glass front window, interlocking finger-joint walls, hand-rubbed matte oil finish.",
    price: "$48",
    schemaPrice: "48.00",
    row: 1,
  },
  {
    id: "collar-holder-board",
    name: "Collar holder board",
    image: "/images/collar-holder-board.webp",
    alt: "Walnut collar holder board engraved with Milo, 2013 to 2026, with a forest-green dog collar hanging from an aged-brass hook",
    description:
      "A solid brass hook under their name, so the collar hangs where you see it instead of in a drawer. The simplest thing we make, and the one people ask for most.",
    meta: "6×8″, maple or walnut",
    materials:
      "1/2″ kiln-dried hard maple or American black walnut board, solid aged-brass collar hook, recessed keyhole wall hanger, satin clear oil finish.",
    price: "$40",
    schemaPrice: "40.00",
    row: 1,
  },
  {
    id: "paw-print-frame",
    name: "Paw print frame",
    image: "/images/paw-print-frame.webp",
    alt: "Deep walnut paw print frame holding a white clay paw impression in a circular recess with Olive, 2012 to 2025 engraved below",
    description:
      "A deep frame cut to fit the clay print from your clinic, their name engraved beneath. Send a measurement, or bring the print in.",
    meta: "Sized to your print",
    materials:
      "Kiln-dried American black walnut outer frame, layered 1/8″ Baltic birch stepped recess well cut to your clay disc, recessed keyhole hanger, hand-rubbed matte oil finish.",
    price: "$48",
    schemaPrice: "48.00",
    row: 1,
  },
  {
    id: "live-edge-plaque",
    name: "Live-edge photo plaque",
    image: "/images/live-edge-plaque.webp",
    alt: "Live-edge wood slab with natural bark edges, laser-engraved with a soft dog portrait and the name Barnaby",
    description:
      "Their portrait burned into a slab with the bark still on it. Pale wood, so the face has something to read against. The piece people hang where they see it every morning.",
    meta: "6×8″ or 8×10″",
    materials:
      "3/4″ kiln-dried pale basswood or hard maple live-edge slab with natural bark edge, fine-sanded face, UV-resistant matte clear coat, sawtooth wall hanger.",
    price: "from $55",
    schemaPrice: "55.00",
    row: 1,
  },
  {
    id: "memorial-ornament",
    name: "Memorial ornament",
    image: "/images/memorial-ornament.webp",
    alt: "Round birch wood memorial ornament with jute twine, laser-engraved with a paw print, Clover, and 2014 to 2026",
    description:
      "A wood round with their name, dates and paw, for the first Christmas without them. Many people order a few so the whole family has one.",
    meta: "3″ round · 3 for $45",
    materials:
      "3/16″ grade-A Baltic birch wood disc, fine-sanded edges, natural braided jute twine hanging loop, light satin sealer.",
    price: "$18",
    schemaPrice: "18.00",
    row: 1,
  },
  {
    id: "collar-tag-keychain",
    name: "Collar tag keychain",
    image: "/images/collar-tag-keychain.webp",
    alt: "Round brushed stainless steel memorial keychain engraved with a paw print, Penny, and 2015 to 2026",
    description:
      "Engraved both sides, through the anodizing to bright silver — it can't wear off. Send a photo of their old tag and we'll match the shape, so the original stays as it is.",
    meta: "1.25″ round, bone or heart · black, slate or deep green",
    materials:
      "1.5mm heavy-gauge anodized aluminum (matte black, slate, or deep forest green) laser-etched to bright raw silver, stainless steel split key ring.",
    price: "$22",
    schemaPrice: "22.00",
    row: 1,
  },
  {
    id: "slate-wall-plaque",
    name: "Slate wall plaque",
    image: "/images/slate-wall-plaque.webp",
    alt: "Natural dark slate wall plaque with chipped edges resting on an oak shelf, engraved with a cat paw print, Winnie, and 2010 to 2026",
    description:
      "Natural slate with a chipped edge, for anyone who'd rather have stone than wood. Hangs or stands on a shelf.",
    meta: "5×7″ or 8×10″",
    materials:
      "3/8″ natural cleft charcoal stone slate with hand-chipped raw edges, mineral oil finish for deep contrast, protective felt feet on back.",
    price: "from $45",
    schemaPrice: "45.00",
    row: 2,
  },
  {
    id: "urn-box-plate",
    name: "Urn or box plate",
    image: "/images/urn-box-plate.webp",
    alt: "Matte black anodized aluminum memorial plate mounted on a cedar box urn, engraved with Maple, 2013 to 2026, Always in the kitchen.",
    description:
      "A thin engraved plate sized to the urn or cedar box you already have. Send us the measurement and we'll cut it to fit.",
    meta: "Slate or anodized aluminum",
    materials:
      "1mm matte black or brushed bronze anodized aluminum (or 1/4″ natural cleft slate), industrial 3M archival adhesive backing or pre-drilled brass pin holes.",
    price: "from $33",
    schemaPrice: "33.00",
    row: 2,
  },
];

export const ORDER_OPTIONS = [
  "The Keepsake Case — 8×10″ (from $85)",
  "The Keepsake Case — 10×12″ (from $110)",
  "Fur keepsake box ($48)",
  "Collar holder board ($40)",
  "Paw print frame ($48)",
  "Live-edge photo plaque (from $55)",
  "Memorial ornament ($18, or 3 for $45)",
  "Collar tag keychain ($22)",
  "Slate wall plaque (from $45)",
  "Urn or box plate (from $33)",
  "Not sure yet — please advise",
];

export const FAQS = [
  {
    q: "Will it fit the paw print my vet gave me?",
    a: "Yes — we cut the recess to your print rather than making you find a print that fits a frame. Clinics use a few different clay kits and the discs aren't all the same size, so we go off a photo of yours next to a ruler, or the print itself if you'd rather send it.",
  },
  {
    q: "How does the 50% deposit work?",
    a: "A 50% deposit at checkout locks in your spot in our Schaumburg workshop queue and covers your custom scaled proof (emailed within 24 hours). The remaining 50% balance is due by email link only after you approve every character — or you can choose to pay in full at checkout. Your deposit is 100% refundable if you cancel for any reason before approving your proof.",
  },
  {
    q: "How long does it take?",
    a: "A proof comes back within a day, usually the same evening. Once you approve it, engraving and shipping take 5–7 days. If you're facing a service or burial date, say so in the form and we'll work around it.",
  },
  {
    q: "Can you engrave a photo, really?",
    a: "Yes. The laser varies how deeply it burns to create shading, the way a pencil drawing does. It reads as a soft portrait rather than a sharp photograph, which most people prefer for this. You'll see the proof first either way.",
  },
  {
    q: "Will you lose my fur clipping or break my clay print?",
    a: "It's the thing we're most careful about, because it's the one thing that can't be replaced. We only use part of a fur clipping and return the rest. If you send a clay print, we photograph it on arrival, pack it the way it came, and ship it back set into the finished piece. If something of yours is damaged in our hands, we'll tell you straight away — we won't quietly substitute anything.",
  },
  {
    q: "What if the engraving comes out wrong?",
    a: "If what you receive doesn't match the proof you approved, we remake it at no charge. If you approved a proof with a typo in it, tell us anyway — we'll remake it at material cost.",
  },
  {
    q: "Can I send my dog's actual collar or tag?",
    a: "You can. We can engrave the back of an existing anodized or coated tag, or copy its shape in a new one so the old one stays as it is. Bare stainless needs a different process, so we'd talk it through with you first rather than risk your original. Mail it with tracking and we'll return it in the same package.",
  },
  {
    q: "Can you engrave in another language or alphabet?",
    a: "Yes — at no extra charge. Because we laser-engrave directly into wood, slate, leather, and anodized aluminum, we can burn any language, script, accent, or symbol: Spanish, Polish, French, German, Chinese, Japanese, Korean, Arabic, Hebrew, Hindi, Cyrillic, Greek, and more. Type the exact wording on the order page (or send us a photo of handwritten lettering) and you'll check every character on your free proof before we cut.",
  },
  {
    q: "Is there a cheaper option?",
    a: "The $18 ornament and the $22 metal keychain are the smallest pieces we make, and the keychain is the one people carry longest. If cost is the problem and a clinic referred you, mention it — we keep a few aside each month at no charge.",
  },
];

