# Design

Recorded from the built world, not from intention. Seed key `b4c07f49`.

## World

**Analytical record.** The site is the certificate, not a brochure about one.
Lab-paper ground, graphite ink, hairline rules, softly cornered panels.
Everything the old build used to carry meaning — glassmorphism panels, gradient
text, coloured glows, pill buttons, section eyebrows — is gone, and contrast is
carried by weight and rule instead.

**Corners.** `--radius: 7px` on panels and controls, `--radius-sm: 5px` on
small chrome (icon buttons, focus rings). Hairline mosaics — the catalogue grid
— still meet square internally; only the outer container is rounded, via
`overflow-hidden`. Rounding individual mosaic cells breaks the shared-edge
grammar the catalogue is built on.

## Colour

Every colour has exactly one job. There is no decorative accent.

| Token | Light | Dark | Job |
|---|---|---|---|
| `--ground` | `#edeee9` | `#0f1113` | The bench. Lives on `html` only — an opaque `body` background paints over the graticule. |
| `--sheet` | `#f7f8f4` | `#17191c` | The document surface: modules, footer, panels. |
| `--sheet-2` | `#e4e6e0` | `#202327` | Recessed cells and header tabs. |
| `--ink` | `#14161a` | `#e9eae5` | Graphite. |
| `--ink-2` | `#545a62` | `#a2a8ae` | Secondary prose. |
| `--ink-3` | `#656b72` | `#7e858c` | Field labels and axis ticks. Values are set to clear 4.5:1 on `--ground`; do not lighten. |
| `--rule` / `--rule-2` | `#cdd0c8` / `#a8ada2` | `#2c2f33` / `#454a50` | Hairlines and emphasised rules. |
| `--signal` | `#3a1dd1` | `#8b74ff` | UV — the wavelength purity is read at. **One primary action per view.** |
| `--hazard` | `#e8c300` | `#f0ce1e` | The legal boundary and depleted stock. Nothing else, ever. |
| `--plate` | `#f8f8f8` (both) | | Photographic ground. Deliberately does **not** invert: the catalogue photos are shot light, and a theme-flipped cell renders them as pale rectangles on a dark card. Images composite with `mix-blend-multiply` so no tile seam exists. |

No gradients. No glows. `--radius` is `2px`.

## Type

- **Archivo** (`--ff-display`) — display and UI. `.display` runs weight 800,
  `-0.035em`, `line-height: 0.94`.
- **Azeret Mono** (`--ff-mono`) — **measured quantities, units, identifiers and
  axis labels only.** Not navigation, not section headings, not decoration.
- `.field` is the mono label for data. `.label` is its display-face counterpart
  for everything that is not a measurement.
- Both carry `latin-ext`; Romanian diacritics depend on it.
- Canvas textures must read the resolved family from `--ff-display` /
  `--ff-mono` and wait on `document.fonts.ready`. `next/font` registers a hashed
  family name, so a canvas asking for `"Archivo"` silently draws Helvetica.

## Primitives

`.sheet` `.tab` `.field` `.label` `.value` `.spec-row` `.display` `.btn`
`.btn-signal` `.graticule` `.trace`

Browser surfaces are themed, not defaulted: selection, caret, scrollbar, focus
ring, underline offset, and `tabular-nums` on all data.

## The specimen

A live React Three Fiber vial, `aria-hidden`, decorative — the page is fully
usable without it.

- Closed lathe contour, so the glass has real wall thickness. Refraction needs
  two surfaces.
- `MeshTransmissionMaterial` refracting an **in-scene backdrop plane** carrying
  the page's own graticule at matched 96px pitch. This is load-bearing: the
  canvas is transparent over DOM, so without scene geometry behind it the vial
  renders as an opaque cylinder. Earlier attempts using the material's
  `background` prop, and black gobo cards to fake edges by darkening, both
  produced grey plastic. Edges must come from refraction.
- Lit neutrally. No coloured lights — a tinted rim reads as a glow.
- Label texture zones the readable panel onto the camera-visible arc; spread
  evenly across the wrap, the compound name bends ~90° and is unreadable.
- Idle motion is a ±7° sway, never a spin: a rotating label faces away.
- `frameloop` stops once the hero leaves; the canvas costs ~17fps otherwise.

## Motion

One authored moment: `.trace`, a clip-path wipe, from an already-visible
default. Exponential ease-out (`--ease`) is the only curve. Full
`prefers-reduced-motion` support.

## Honesty rules — these are load-bearing

The business holds **no** CoA scans, chromatograms, lot numbers, testimonials or
certifications. The build must never render one.

- The vial label prints `PURITATE —` and `LOT —`. It once printed
  `99.9% HPLC`, which no lot in the catalogue reaches.
- Specimen callouts state only what PRODUCT.md supports. They once cited
  `ISO 8362-5` and `TIP I` — a conformance standard and a glass classification.
  Naming a standard is a claim.
- The purity axis reports a **measured range** computed from live catalogue
  values, with the count of unanalysed lots disclosed (`17 din 22`). It once
  claimed a guaranteed 99% floor that the catalogue below it contradicted.
- Products with no recorded purity render `—`, never a missing row.
- Kit contents render only for products actually sold as kits.
- The research-use warning, including "Minim 18 ani", appears on every
  commercial surface: landing, `/produse`, `/produse/[slug]`, `/calitate`.

## Known open

- Refraction through the wall resolves fewer grid lines than a purist would
  want; the specimen reads closer to satin than optical glass.
- Product photography is generic stock, identical across compounds. No design
  work fixes this.
- Dark mode has not been through a formal review pass.
- `/admin` inherits tokens through legacy shims in `globals.css`; its structure
  was left alone.
