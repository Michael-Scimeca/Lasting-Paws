# Lasting Paws — Styling Guide & Design System

Live visual reference: `http://localhost:4000/style-guide`

## 1. Design Principles
- **100% Flat & Sharp (`--radius: 0px`)**: Zero rounded corners, zero drop shadows, zero blob masks.
- **Unified Site Max-Width (`--site-max-w: 1620px`)**: Every page and every section container (`.wrap`, `.wrap-clinics`, `.wrap-ideas`, `.wrap-guide`, `.wrap.narrow`) shares the exact same `1620px` max-width and `28px` (`20px` mobile) side padding.
- **Calm Evening Ground**: Deep charcoal (`#1F2321`) paired with warm cream typography (`#EDE4D6`), burnished gold (`#B8924A`), and dusty sage (`#8FA38E`).
- **Editorial Contrast**: Solid gold story blocks (`StoryCalloutCard`) punctuate rectangular product photography inside 3-column grids.
- **Responsive Navigation**: Clean transparent inline links on desktop (`> 1024px`); gold Dog Paw button (`#E6A93F`, `-26deg`, `98px`) + flat matte `#111111` slide-out drawer on tablet & mobile (`<= 1024px`).

## 2. CSS Custom Properties (`src/app/globals.css`)
```css
:root {
  --bg: #1F2321;
  --header-bg: #1F2321;
  --surface: #282D2A;
  --paper: #282D2A;
  --input-bg: #282D2A;
  --line-bg: #343935;
  --line: #343935;
  --on-bg: #EDE4D6;
  --on-bg-soft: #B9B0A2;
  --ink: #EDE4D6;
  --ink-soft: #B9B0A2;
  --mint: #8FA38E;
  --yellow: #B8924A;
  --pink: #B8924A;
  --purple: #B8924A;
  --cyan: #8FA38E;
  --orange: #B8924A;
  --featured-bg: #282D2A;
  --quote-bg: #B8924A;
  --btn-bg: #B8924A;
  --btn-ink: #1F2321;
  --paws-color: #111111;
  --paw-btn-color: #E6A93F;
  --paw-btn-ink: #3D4D45;
  --nav-bg: #111111;
  --nav-ink: #FFFFFF;
  --nav-accent: #E6A93F;
  --paw-top: 15px;
  --paw-right: 0px;
  --paw-size: 98px;
  --paw-rot: -26deg;
  --paw-btn-opacity: 1.00;
  --paws-display: block;
  --paws-opacity: 0.23;
  --paws-tile: 990px;
  --paws-width: 860px;
  --paws-height: 560px;
  --paws-top: 0px;
  --paws-left: 0px;
  --paws-rot: 0deg;
  --paws-repeat: repeat;
  --card-paws-color: #111111;
  --card-paws-display: block;
  --card-paws-opacity: 0.22;
  --card-paws-tile: 420px;
  --card-paws-width: 340px;
  --card-paws-height: 250px;
  --card-paws-top: 0px;
  --card-paws-right: 0px;
  --card-paws-rot: 0deg;
  --eyebrow-size: 25px;
  --eyebrow-rot: -1.2deg;
  --eyebrow-x: -1px;
  --eyebrow-y: 18px;
  --eyebrow-mb: 12px;
  --eyebrow-ls: 0.04em;
}
```

## 3. Typography
- **Display (`--display`)**: `Barlow Condensed` (700/800/900, uppercase, tight line-height `0.92–0.96`).
- **Script Eyebrow (`--marker`)**: `Permanent Marker` (400, rotated `-1.2deg`).
- **Body (`--sans`)**: `Open Sans` (400/500/600/700, `16px`, line-height `1.65`).

## 4. Core Components
### Editorial Gold Story Card (`<StoryCalloutCard />` / `.story-card`)
- **File**: `src/components/StoryCalloutCard.tsx`
- **Tones**: `gold` (`var(--yellow)` fill + `#1F2321` dark ink — primary), `sage` (`var(--mint)` + `#1F2321`), `surface` (`var(--surface)` + `var(--on-bg)`).
- **Usage**: Drop directly into `.grid.cols-3` product grids to anchor brand voice alongside flat rectangular keepsake photos.

### Flat Rectangular Product Card (`.card` + `<BlobMaskedImage />`)
- Crisp `0px` radius `4:3` or `1:1` photography (`object-fit: cover`) with optional flat top-left corner tag (`.blob-flat-badge`).

### FAQ Accordion (`details.faq-item`)
- Transparent flat row with a single gold bottom border (`1px solid var(--yellow)`).

### Visual Product Dropdown (`<OrderForm />` / `.lp-select`)
- Custom accessible listbox displaying real `48×48px` trigger and `58×58px` option thumbnails across all 34 laser-engraved products.

### Background Paw Pattern (`.top-right-paws`)
- Top-left anchored, horizontally flipped (`scaleX(-1)`), alpha-masked with `--paws-color: #111111` at `0.23` opacity (`990px` tile scale).
