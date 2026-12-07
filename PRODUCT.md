# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: informed individuals in Romania who already know the compounds by name
(BPC-157, Semax, Selank, GHK-Cu, Retatrutida, Klow, MOTS-C, NAD+, CJC-1295,
Ipamorelin, Tesamorelin, TB-500). They arrive with a compound already in mind,
compare purity and price against other suppliers, and order for their own
research. They are not first-time browsers who need the category explained.

"Research use only" is the legal boundary the business operates inside, not a
description of who the buyer is. Copy must keep the warning verbatim and must
never suggest human use.

Secondary: nobody confirmed. Do not design for institutional procurement.

## Product Purpose

A Romanian-language e-commerce site selling research peptides with delivery
inside Romania. Success is a repeat buyer who trusts the purity figure enough
to reorder without shopping around.

## Positioning

Purity stated as a number per product, plus a certificate of analysis available
on request per lot, sold in RON with domestic courier delivery in 2–5 working
days. The differentiator a neighbouring shop could not truthfully copy is the
combination of named per-lot analysis and a Romanian-domestic supply chain —
not the compounds themselves, which are commodities.

## Operating Context

- Buyers evaluate on: compound name, mg per vial, purity %, price in RON,
  stock status. Those five facts are the actual decision surface.
- Products ship as lyophilised powder in sealed sterile glass vials.
  Recommended storage −20°C, stated stability 24 months from manufacture.
- No cold-chain shipping is offered. Never reintroduce cold-chain claims;
  they were deliberately removed (commit e9592e1).
- Catalog is sold heavily as multi-vial "Kit" and "Kit x3" bundles, so
  quantity/format is part of the product name and must stay legible.

## Capabilities and Constraints

- Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, TypeScript.
- Supabase for auth, products, orders; Resend for transactional email.
- React Three Fiber + three.js render a persistent WebGL stage behind the
  landing page. Scroll drives it through two refs; no per-frame React renders.
- `AGENTS.md` binds: this Next.js version has breaking changes from training
  data. Read `node_modules/next/dist/docs/` before writing framework code.
- Live catalog: 22 active products, 150–1180 RON. Real purity values on record
  include 99.58% and 99.90%.
- Site language is Romanian (`lang="ro"`). Diacritics must render correctly;
  the type stack needs `latin-ext`.
- Routes: `/`, `/produse`, `/produse/[slug]`, `/calitate`, `/contact`, `/cos`,
  `/checkout`, `/checkout/confirmare`, `/cont/*`, `/contul-meu`, `/termeni`,
  `/confidentialitate`, `/admin/*`.
- Guest checkout is an explicit supported path (commit 6db14d4). Do not
  gate purchase behind account creation.

## Brand Commitments

- Name: PeptideResearch.ro. Wordmark is rendered as text with `.ro` de-emphasised.
- Logo asset: `public/images/logo.png` — keep as the brand mark.
- Product photography exists at `public/images/*.png` for six compounds.
- Legally required warning text, kept verbatim: products are for professional
  laboratory research only, not for human consumption, 18+.

## Evidence on Hand

- Real: product names, mg formats, RON prices, stock state, purity percentages,
  six product photographs, the logo.
- **Not on hand:** CoA documents, HPLC chromatogram images, per-lot IDs,
  customer testimonials, lab partner names, order volumes, certifications.
  User confirmed none of this exists yet. Any surface that would display them
  ships as a clearly marked placeholder on the user's fill-in list. Never
  fabricate a certificate, a chromatogram, a lot number, or a review.

## Product Principles

1. **The five decision facts lead.** Compound, format, purity, price, stock.
   Anything that pushes those below the fold is decoration that cost a sale.
2. **Claim only what can be produced.** Purity is a number the business stands
   behind; everything else stays unstated until documents exist.
3. **The buyer already knows the compounds.** Do not explain the category.
   Speed to the specific product beats education.
4. **The legal boundary is load-bearing, not decorative.** The research-use
   warning is visible on every commercial surface and never softened.
5. **Romanian first.** Copy, currency, delivery expectations, and diacritics
   are all domestic; nothing reads like a translated US storefront.

## Accessibility & Inclusion

No product-specific standard was established. Baseline: the WebGL stage is
decorative and `aria-hidden`; the page must be fully usable and legible with
it absent, and must honour `prefers-reduced-motion`.
