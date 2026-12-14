export type IdeaCategory = "fur" | "paw" | "home" | "gift";

export interface IdeaConcept {
  id: string;
  title: string;
  cat: IdeaCategory;
  badge: string;
  price: string;
  image: string;
  alt: string;
  description: string;
  materials: string;
  laserNotes: string;
}

export const IDEA_FILTERS: { id: "all" | IdeaCategory; label: string }[] = [
  { id: "all", label: "All 24 concepts" },
  { id: "fur", label: "Boxes, fur & whiskers" },
  { id: "paw", label: "Paw, nose & photo" },
  { id: "home", label: "Home, garden & clinic" },
  { id: "gift", label: "Small keepsakes & wearables" },
];

export const IDEAS: IdeaConcept[] = [
  {
    id: "fur-vial-stand",
    title: "Corked Fur Vial Stand",
    cat: "fur",
    badge: "Etsy bestseller",
    price: "$28–$38",
    image: "/business/ideas/fur-vial-stand.webp",
    alt: "Layered walnut and birch laser-cut desktop stand holding a corked glass fur vial engraved Gus 2012 to 2026",
    description:
      "Two-layer laser-cut birch and walnut slotted tabletop stand cradling a tiny corked glass bottle of fur beside their name and dates.",
    materials:
      "1/8″ Baltic birch and American black walnut hardwood plywood, borosilicate clear glass vial with natural tapered cork stopper, matte oil finish.",
    laserNotes: "~8 min cut + engrave, snap-fit slotted base",
  },
  {
    id: "photo-collar-frame",
    title: "Photo & Collar Slot Frame",
    cat: "paw",
    badge: "Etsy bestseller",
    price: "$48–$65",
    image: "/business/ideas/photo-collar-frame.webp",
    alt: "Layered walnut and maple wall frame with black and white dog photo, Luna 2014 to 2026 engraved, and leather collar threaded through bottom slots",
    description:
      "Wall frame with a 4×6″ photo opening on top and two horizontal laser-cut slots underneath so the pet's collar wraps cleanly around the wood.",
    materials:
      "1/4″ and 1/8″ layered Baltic birch & American black walnut hardwood plywood, clear glass photo cover, rear sawtooth hanger, satin oil finish.",
    laserNotes: "~15 min cut + engrave, clean layered glue-up",
  },
  {
    id: "nose-print-disc",
    title: "Nose Print Keepsake Disc",
    cat: "paw",
    badge: "Rising trend",
    price: "$24–$34",
    image: "/business/ideas/nose-print-disc.webp",
    alt: "3.5 inch maple wood disc on a slotted walnut stand laser-engraved with a detailed dog nose print and Theo",
    description:
      "A 3.5″ pale maple medallion resting in a miniature slotted walnut stand, engraved from a close-up phone photo of their nose print.",
    materials:
      "1/4″ solid hard maple disc (3.5″ diameter) paired with a 1/8″ interlocking American black walnut tabletop stand, hand-rubbed matte finish.",
    laserNotes: "~10 min high-DPI dithered/grayscale engrave",
  },
  {
    id: "paw-fur-window",
    title: "Paw-Cutout Fur Window Plaque",
    cat: "fur",
    badge: "Etsy bestseller",
    price: "$34–$45",
    image: "/business/ideas/paw-fur-window.webp",
    alt: "Layered birch and walnut standing plaque with a clear acrylic paw print cutout revealing cream dog fur inside, engraved Daisy 2011 to 2026",
    description:
      "Stacked birch and walnut standing block with a clear-acrylic paw cutout in the front so the pet's real fur shows through the paw silhouette.",
    materials:
      "Four stacked layers of 1/8″ Baltic birch and American black walnut hardwood plywood, 1.5mm crystal-clear cast acrylic front pane, removable rear panel.",
    laserNotes: "~12 min cut + engrave (score/snap acrylic by hand)",
  },
  {
    id: "leather-keychain",
    title: "Veg-Tan Leather Keychain",
    cat: "gift",
    badge: "Fastest margin",
    price: "$18–$26",
    image: "/business/ideas/leather-keychain.webp",
    alt: "Saddle-tan vegetable-tanned leather keychain with brass rivet and ring, laser-engraved with paw print, Scout, 2015 to 2026",
    description:
      "Warm saddle-tan vegetable-tanned leather strap fob with an antique brass rivet and ring. Engraves deeply and cleanly without marking spray.",
    materials:
      "3.2mm full-grain saddle-tan vegetable-tanned bridle leather, solid antique-brass double-cap rivet and split key ring, burnished edges.",
    laserNotes: "~90 seconds engrave — great everyday carry",
  },
  {
    id: "cat-whisker-box",
    title: "Cat Whisker Keepsake Box",
    cat: "fur",
    badge: "Cat-owner niche",
    price: "$32–$42",
    image: "/business/ideas/cat-whisker-box.webp",
    alt: "Slim finger-joint walnut and birch laser-cut box with sliding clear acrylic lid holding white cat whiskers on dark felt, engraved with cat silhouette and Cleo",
    description:
      "A slim 6×1.75″ finger-joint box with dark felt lining and a sliding clear acrylic lid made specifically for shed cat whiskers.",
    materials:
      "1/8″ American black walnut and Baltic birch interlocking box walls, charcoal wool-blend felt floor lining, 1/8″ sliding clear cast acrylic lid.",
    laserNotes: "~10 min Boxes.py finger-joint cut + engrave",
  },
  {
    id: "desktop-photo-paw-easel",
    title: "Desktop Photo & Paw Easel",
    cat: "paw",
    badge: "Clinic referral fit",
    price: "$42–$55",
    image: "/business/ideas/desktop-photo-paw-easel.webp",
    alt: "Horizontal layered birch and walnut tabletop easel on slotted walnut feet holding a dog photo on the left and a recessed clay paw print on the right with Bear 2013 to 2026",
    description:
      "Nightstand-sized horizontal stand pairing a 4×4″ photo with a custom stacked-plywood well for the vet clinic's clay paw print.",
    materials:
      "Multi-layer 1/8″ Baltic birch and American black walnut hardwood plywood, custom-measured clay print recess, dual slotted walnut easel feet.",
    laserNotes: "~16 min cut + engrave, sized to client's clay disc",
  },
  {
    id: "slate-portrait-plaque",
    title: "Slate Photo Portrait Plaque",
    cat: "paw",
    badge: "High perceived value",
    price: "$38–$55",
    image: "/business/ideas/slate-portrait-plaque.webp",
    alt: "Raw-edge charcoal slate plaque standing on two slotted walnut wood feet, laser-engraved in pale silver-white with a senior golden retriever portrait and Rosie 2010 to 2025",
    description:
      "Natural chipped-edge charcoal slate standing on two minimal laser-cut walnut feet, photo-engraved directly to a frosted silver-white portrait.",
    materials:
      "7×9″ natural cleft charcoal stone slate (3/8″ thick) with raw hand-chipped edges, mineral oil contrast seal, pair of slotted American black walnut display feet.",
    laserNotes: "~25 min inverted grayscale photo engrave on slate",
  },
  {
    id: "silhouette-wall-sign",
    title: "3D Layered Silhouette Sign",
    cat: "paw",
    badge: "Easy 3D look",
    price: "$36–$48",
    image: "/business/ideas/silhouette-wall-sign.webp",
    alt: "Square birch wall plaque framed in walnut with a 3D raised laser-cut dark walnut Labrador silhouette glued above Otis 2012 to 2026",
    description:
      "A 7×7″ birch plaque framed in walnut with a raised 3mm laser-cut walnut breed silhouette glued on top for clean dimensional shadow.",
    materials:
      "1/4″ Baltic birch backer board, 1/8″ American black walnut perimeter frame and raised 3D breed silhouette cutout, matte clear finish, rear wall hanger.",
    laserNotes: "~10 min cut + engrave, zero photo prep required",
  },
  {
    id: "portrait-magnet-tile",
    title: "Portrait Keepsake Magnet Tile",
    cat: "gift",
    badge: "Great add-on",
    price: "$16–$22",
    image: "/business/ideas/portrait-magnet-tile.webp",
    alt: "2.5 inch square layered birch and dark walnut wooden tile laser-engraved with a scruffy terrier portrait and Pippa",
    description:
      "Pocket-sized 2.5″ two-layer birch and walnut tile with a recessed magnet on the back — easy family add-on when someone already orders a main piece.",
    materials:
      "2.5×2.5″ dual-layer 1/8″ Baltic birch face over American black walnut backer, flush-mounted 10mm rare-earth neodymium magnet, satin oil seal.",
    laserNotes: "~5 min engrave + cut, uses scrap plywood",
  },
  {
    id: "tea-light-holder",
    title: "Memorial Tea-Light Holder",
    cat: "gift",
    badge: "Sympathy gift",
    price: "$26–$36",
    image: "/business/ideas/tea-light-holder.webp",
    alt: "3.5 inch finger-joint birch and walnut wooden tea-light candle holder with a glowing paw cutout and Murphy 2011 to 2026 engraved",
    description:
      "A 3.5″ finger-joint birch and walnut cube holding a glass votive or LED tea light, casting gentle warm light through a laser-cut paw.",
    materials:
      "3.5″ cube built from 1/8″ Baltic birch walls with an American black walnut top rim, frosted glass votive cup, and warm-glow flameless LED tea light included.",
    laserNotes: "~10 min finger-joint cut + front engrave",
  },
  {
    id: "bookmark-token-set",
    title: "Bookmark & Pocket Token Set",
    cat: "gift",
    badge: "Low-cost mail-flat",
    price: "$14–$20",
    image: "/business/ideas/bookmark-token-set.webp",
    alt: "Flat-lay of a walnut wood bookmark with tan suede cord engraved Tilly 2013 to 2026 beside a round birch pocket coin engraved Always with you",
    description:
      "A slim walnut veneer bookmark with suede cord paired with a 1.5″ maple pocket coin — mails flat in a padded envelope as a quiet sympathy gift.",
    materials:
      "2mm thin-cut American black walnut bookmark with tan suede tassel cord, paired with a 1.5″ solid hard maple pocket coin, smooth beeswax oil finish.",
    laserNotes: "~4 min batch engrave, ideal for clinic sympathy mailings",
  },
  {
    id: "wind-chime-sail",
    title: "Memorial Wind Chime Sail",
    cat: "home",
    badge: "Personalization Mall top seller",
    price: "$38–$54",
    image: "/business/ideas/wind-chime-sail.webp",
    alt: "Bronze-tube memorial wind chime with a walnut wooden wind sail laser-engraved with paw print, Charlie, 2012 to 2026, Listen to the wind.",
    description:
      "A tuned bronze aluminum wind chime finished with a custom laser-engraved walnut wind sail reading their name, dates, and a quiet line.",
    materials:
      "Powder-coated bronze-anodized aluminum chime tubes, UV-resistant braided nylon cord, 1/4″ solid American black walnut wind sail sealed with marine spar urethane.",
    laserNotes: "~6 min engrave on flat wooden sail, seal with spar urethane",
  },
  {
    id: "slate-garden-stake",
    title: "Slate Garden Stake Marker",
    cat: "home",
    badge: "Outdoor memorial",
    price: "$34–$48",
    image: "/business/ideas/slate-garden-stake.webp",
    alt: "Raw-edge charcoal slate plaque mounted on a black steel garden stake in a terracotta pot with rosemary, engraved Max 2011 to 2026 Favorite sunny spot.",
    description:
      "Weatherproof natural chipped-edge charcoal slate bolted to a slim black metal garden stake for a yard, patio planter, or sunny resting spot.",
    materials:
      "6×4″ natural cleft charcoal stone slate (3/8″ thick, frost-proof) mounted with stainless steel hardware to a 14″ powder-coated matte black steel garden stake.",
    laserNotes: "~10 min direct slate engrave (frosty white, won't fade)",
  },
  {
    id: "hardwood-photo-album",
    title: "Hardwood Memory Photo Album",
    cat: "fur",
    badge: "Uncommon Goods vibe",
    price: "$42–$58",
    image: "/business/ideas/hardwood-photo-album.webp",
    alt: "Walnut plywood pet memory photo album bound with a saddle-tan leather spine and brass Chicago screws, engraved with golden retriever line art, Finn, 2013 to 2026",
    description:
      "Laser-cut walnut plywood covers bound with a leather spine and brass Chicago screws, holding thick cream pages for favorite prints and sympathy cards.",
    materials:
      "1/8″ American black walnut hardwood covers, full-grain saddle-tan leather spine hinge, solid brass Chicago binding posts, 30 acid-free 250gsm archival cream sheets.",
    laserNotes: "~12 min cover cut + fine-line portrait engrave",
  },
  {
    id: "slate-coaster-set",
    title: "4-Piece Slate Coaster Set",
    cat: "home",
    badge: "High-margin bundle",
    price: "$28–$38",
    image: "/business/ideas/slate-coaster-set.webp",
    alt: "Set of four stacked raw-edge charcoal slate coasters with cork backs, top coaster laser-engraved with fine-line dog portrait, Ruby, 2014 to 2026",
    description:
      "Four cork-backed rough-edge charcoal slate coasters engraved in frosted chalk-white with custom line art of their face or actual ink paw print.",
    materials:
      "Set of four 4×4″ natural cleft charcoal stone slate coasters (1/4″ thick) with full-coverage natural cork pads underneath, sealed with food-safe mineral oil.",
    laserNotes: "~16 min jigged batch of 4 on your 400×400mm bed",
  },
  {
    id: "photo-memory-cube",
    title: "Photo Memory Cube Box",
    cat: "fur",
    badge: "Personalization Mall classic",
    price: "$44–$60",
    image: "/business/ideas/photo-memory-cube.webp",
    alt: "4.5 inch finger-joint birch and walnut wooden memory cube with framed black and white dog photo on left side and Teddy 2012 to 2026 engraved on front",
    description:
      "A 4.5″ finger-joint birch cube with a lift-off walnut lid for storing a collar, tags, or fur inside — displaying favorite photos and engraving outside.",
    materials:
      "4.5″ cube in 1/8″ Baltic birch with interlocking finger joints, fitted American black walnut lift-off lid, walnut photo frame trims, clear glass photo inserts.",
    laserNotes: "~14 min cut + engrave, crisp interlocking box joints",
  },
  {
    id: "window-suncatcher",
    title: "Wood & Amber Suncatcher",
    cat: "home",
    badge: "Etsy bestseller",
    price: "$26–$36",
    image: "/business/ideas/window-suncatcher.webp",
    alt: "Round 3mm walnut laser-cut window suncatcher with a peaceful sitting cat silhouette backlit by warm amber frosted acrylic and a hanging birch tag engraved Mochi",
    description:
      "A tasteful walnut ring with a laser-cut cat or dog silhouette backed by warm honey-amber acrylic that glows in morning light, plus an engraved name tag.",
    materials:
      "5″ diameter 1/8″ American black walnut outer ring and silhouette, translucent honey-amber frosted cast acrylic backing, 1/8″ Baltic birch name charm, brass hanging chain.",
    laserNotes: "~8 min wood cut + engrave (amber acrylic cuts on 10W diode!)",
  },
  {
    id: "leather-memorial-cuff",
    title: "Leather Memorial Cuff",
    cat: "gift",
    badge: "Wearable keepsake",
    price: "$22–$32",
    image: "/business/ideas/leather-memorial-cuff.webp",
    alt: "Slim saddle-tan vegetable-tanned leather cuff bracelet with antique brass stud button laser-engraved with paw print, Louie, 2014 to 2026",
    description:
      "A quiet, understated 1/2″ saddle-tan veg-tan leather wrist cuff fastened with an antique brass stud — subtle everyday wear that patinas over time.",
    materials:
      "1/2″ wide 3mm full-grain saddle-tan vegetable-tanned bridle leather, solid antique-brass Sam Browne button stud, hand-beveled and beeswax-burnished edges.",
    laserNotes: "~2 min deep dark burn, zero coating/spray needed",
  },
  {
    id: "large-memory-chest",
    title: "Large Collar & Toy Memory Chest",
    cat: "fur",
    badge: "High-ticket heirloom",
    price: "$68–$95",
    image: "/business/ideas/large-memory-chest.webp",
    alt: "Spacious box-joint natural maple wooden pet memory chest with laser-engraved golden labrador portrait, Cooper, 2011 to 2026, Best friend for fifteen years.",
    description:
      "A roomy 9×6×4″ box-joint wooden memory chest big enough for a leash, collar, bandana, and clay paw print — with a full portrait engraved on the lid.",
    materials:
      "9×6×4″ solid kiln-dried hard maple or clear pine chest with box-joint corners, brass-plated lid hinges and front clasp, hand-sanded matte clear finish.",
    laserNotes: "~25 min full-lid portrait engrave (fits 400×400mm bed)",
  },
  {
    id: "plant-pot-marker",
    title: "Plant Pot Memorial Marker",
    cat: "home",
    badge: "Fast sympathy gift",
    price: "$16–$24",
    image: "/business/ideas/plant-pot-marker.webp",
    alt: "3mm pale birch laser-cut wooden plant marker stake engraved Hazel 2013 to 2026 tucked into a cream ceramic potted houseplant on a wooden windowsill",
    description:
      "A slim birch wooden plant marker for a memorial houseplant, peace lily, or windowsill herb pot — simple, lightweight, and easy to pair with a plant gift.",
    materials:
      "1/8″ Baltic birch or American black walnut stake (6″ tall), moisture-resistant matte polyurethane seal on the soil stem to prevent swelling.",
    laserNotes: "~3 min cut + engrave, ships in a rigid mailer",
  },
  {
    id: "actual-ink-paw-tag",
    title: "Actual-Ink Paw Print Wood Tag",
    cat: "paw",
    badge: "Ink-print clinics",
    price: "$20–$28",
    image: "/business/ideas/actual-ink-paw-tag.webp",
    alt: "5mm pale maple tapered wooden hanging tag with tan leather loop laser-engraved with an authentic textured ink-stamp paw print and Archie",
    description:
      "Built for families whose vet clinic gives an ink paw card instead of clay — we scan the real print with every pad line and burn it into a maple hanging tag.",
    materials:
      "3/16″ solid kiln-dried hard maple tapered wood tag (2.25×3.75″), hand-sanded bevels, 2mm natural saddle-tan round leather hanging cord, matte oil finish.",
    laserNotes: "~6 min LightBurn image trace/dither + cut",
  },
  {
    id: "collar-tag-valet-tray",
    title: "Collar Tag & Key Valet Tray",
    cat: "home",
    badge: "Functional keepsake",
    price: "$34–$46",
    image: "/business/ideas/collar-tag-valet-tray.webp",
    alt: "Stacked 3mm walnut plywood rim valet catchall tray with pale birch floor engraved Duke 2010 to 2025 holding a single tarnished brass dog tag",
    description:
      "An entryway catchall built from stacked walnut plywood rings over an engraved birch floor — a quiet everyday spot for their old tags, keys, or ring.",
    materials:
      "Four stacked layers of 1/8″ American black walnut hardwood rim walls laminated over a 1/4″ Baltic birch engraved floor (7.5×5.5″), protective satin urethane finish, cork bottom pads.",
    laserNotes: "~15 min cut + engrave (zero router/CNC needed)",
  },
  {
    id: "clinic-remembrance-plaque",
    title: "Clinic Remembrance Wall Plaque",
    cat: "home",
    badge: "Clinic B2B · Founding piece",
    price: "$95–$160",
    image: "/business/ideas/clinic-remembrance-plaque.webp",
    alt: "12x14 inch layered birch and walnut framed In Loving Memory veterinary clinic remembrance wall plaque holding six engraved maple name tiles with two blank spaces",
    description:
      "An heirloom comfort-room or lobby memorial board — layered birch and walnut with removable magnetic or slotted maple name tiles you can add to over time.",
    materials:
      "12×14″ framed 1/4″ Baltic birch backboard, solid American black walnut mitered border, 1/8″ hard maple removable name tiles with flush neodymium magnets, rear keyhole hangers.",
    laserNotes: "~20 min board + batch-cut tiles on 400×400mm bed",
  },
  {
    id: "breed-silhouette-fur-window",
    title: "Breed-Silhouette Fur Keepsake",
    cat: "fur",
    badge: "Custom breed cutout",
    price: "$38–$54",
    image: "/images/products/breed-silhouette-fur-window.jpg",
    alt: "Three custom laser-cut stacked Baltic birch and walnut pet silhouettes (cat, golden retriever, French bulldog) with clear acrylic fur windows filled with real fur",
    description:
      "Your pet's own breed silhouette laser-cut from stacked birch and walnut with a clear acrylic window in the body so a real lock of their fur stays visible.",
    materials:
      "Four stacked layers of 1/8″ Baltic birch and American black walnut hardwood plywood, 1.5mm crystal-clear cast acrylic front window, removable rear fill panel, hand-rubbed matte oil.",
    laserNotes: "~12 min custom silhouette stack cut + base engrave",
  },
  {
    id: "hinged-glass-memorial-cabinet",
    title: "Hinged Glass Memorial Cabinet",
    cat: "fur",
    badge: "Heirloom cabinet",
    price: "$95–$130",
    image: "/images/products/hinged-glass-memorial-cabinet.jpg",
    alt: "Deep handcrafted solid American black walnut hinged glass-door memorial cabinet holding a hanging leather collar, corked fur vial, dog portrait, and clay paw print",
    description:
      "A deep solid walnut shadow-box cabinet with a hinged glass door and antique-brass clasp — holding their collar, corked fur vial, clay paw print, and photo behind glass.",
    materials:
      "Solid 3/4″ kiln-dried American black walnut box frame, 1/8″ clear picture glass front door, solid antique-brass hinges, side latch, collar hook, borosilicate corked fur vial.",
    laserNotes: "Laser-engraved bottom walnut rail + custom clay disc cradle",
  },
  {
    id: "two-tier-memory-shelf",
    title: "Two-Tier Keepsake Memory Shelf",
    cat: "fur",
    badge: "Holds toys & collar",
    price: "$110–$145",
    image: "/images/products/two-tier-memory-shelf.jpg",
    alt: "Deep solid walnut two-tier open display shadow shelf holding a leather collar on a wooden peg, glass fur jar, dog photo, bandana, engraved nameplate, tennis ball, plush toy, and clay paw print",
    description:
      "A deep open two-tier solid walnut display shelf with turned wood pegs for a collar and bandana, a glass fur jar, engraved nameplate, and room below for a favorite toy or tennis ball.",
    materials:
      "Solid kiln-dried American black walnut case and center shelf (12×12×4″), turned solid walnut collar and bandana pegs, laser-engraved walnut nameplate, corked glass fur jar, clear acrylic clay easel.",
    laserNotes: "Laser-engraved walnut header plaque + optional birch quote disc",
  },
  {
    id: "slotted-collar-vial-frame",
    title: "3D Name, Collar & Fur Vial Frame",
    cat: "fur",
    badge: "3D raised lettering",
    price: "$78–$105",
    image: "/images/products/slotted-collar-vial-frame.jpg",
    alt: "Walnut-bordered Baltic birch memorial frame with raised 3D walnut name Shadow, portrait photo, hanging corked fur vial under a heart cutout, and woven dog collar strapped through bottom slots",
    description:
      "Combines raised 3D laser-cut walnut lettering, a crisp photo mount, a suspended corked fur vial under a heart cutout, and precision bottom slots that hold their collar flat across the frame.",
    materials:
      "Solid American black walnut outer frame, 1/4″ Baltic birch faceplate with precision collar slots, 1/8″ laser-cut raised walnut 3D name letters, hanging corked borosilicate fur vial.",
    laserNotes: "~14 min slotted birch face + 3D walnut letter cutout & engrave",
  },
  {
    id: "twin-paw-dual-photo-frame",
    title: "Dual-Photo & Twin-Paw Frame",
    cat: "paw",
    badge: "Two photos + prints",
    price: "$64–$86",
    image: "/images/products/twin-paw-dual-photo-frame.jpg",
    alt: "Solid hard maple mitered shadow frame with beveled cream mat displaying two clay paw impressions on the left, two stacked golden retriever photos on the right, and Cooper engraved on the bottom rail",
    description:
      "A warm solid maple gallery frame pairing two square portraits with a recessed bay for one or two clinic clay paw impressions, with their name engraved directly into the wood frame.",
    materials:
      "Solid kiln-dried hard maple mitered shadow frame, acid-free cream beveled conservation mat, recessed clay paw bay, clear glass front, laser-engraved lower frame rail.",
    laserNotes: "Direct laser engraving on solid maple rail + custom mat window cut",
  },
  {
    id: "scrabble-tile-shadow-box",
    title: "Wood-Tile Name & Collar Shadow Box",
    cat: "fur",
    badge: "Custom letter tiles",
    price: "$74–$98",
    image: "/images/products/scrabble-tile-shadow-box.jpg",
    alt: "Dark walnut shadow box with matte charcoal interior holding a hanging collar on the left, dog photo above laser-cut birch wood letter tiles spelling MAX, standing corked fur vial, and engraved quote below",
    description:
      "A deep dark walnut shadow box featuring individual laser-cut birch wood letter tiles spelling their name beneath a favorite photo, paired with a hanging collar hook, fur vial, and quote.",
    materials:
      "Deep solid American black walnut shadow box, matte charcoal interior backing, 1/8″ laser-cut Baltic birch letter tiles, antique-brass collar hook, corked glass fur bottle.",
    laserNotes: "~10 min custom birch tile batch + engraved quote panel",
  },
  {
    id: "laser-cut-keepsake-shadow-box",
    title: "Layered Story Shadow Box",
    cat: "fur",
    badge: "All-in-one tribute",
    price: "$84–$112",
    image: "/images/products/laser-cut-keepsake-shadow-box.jpg",
    alt: "Walnut shadow box with matte charcoal interior containing a hanging leather collar, corked fur vial, laser-cut birch bone date tag, engraved quote medallion, golden retriever photo with heart name tag, and laser-cut silhouette stand",
    description:
      "A complete multi-piece shadow box combining their collar, corked fur vial, portrait photo, laser-cut birch bone date plaque, engraved quote medallion, heart name badge, and standing pet silhouette.",
    materials:
      "Solid American black walnut deep shadow box, matte charcoal backing, 1/8″ Baltic birch & black-stained laser-cut plaques and silhouette stand, antique-brass hook, corked fur vial.",
    laserNotes: "~18 min nested birch plaque + silhouette kit cut & engrave",
  },
  {
    id: "scallop-photo-clay-collar-frame",
    title: "Tri-Display Clay, Photo & Collar Frame",
    cat: "fur",
    badge: "Clay + photo + collar",
    price: "$82–$110",
    image: "/images/products/scallop-photo-clay-collar-frame.jpg",
    alt: "Landscape walnut and charcoal shadow frame with pale birch backing displaying a white clay paw print left, square dog photo inside a scalloped walnut mat right, engraved name Cody in center, and dog collar mounted horizontally across the bottom",
    description:
      "A wide landscape shadow frame uniting a clinic clay paw print, a laser-cut scalloped walnut photo border, clean engraved name & dates across the center, and their collar mounted flat along the bottom.",
    materials:
      "Solid American black walnut outer frame, 1/4″ Baltic birch engraved backplate with custom clay recess and horizontal collar mounting slots, laser-cut walnut scalloped photo mat.",
    laserNotes: "~15 min recessed clay cutout + scalloped walnut mat + engraving",
  },
];
