import type { Metadata } from 'next'
import { Archivo, Azeret_Mono } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/components/CartProvider'
import { ThemeProvider, THEME_INIT_SCRIPT } from '@/components/ThemeProvider'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageChrome from '@/components/PageChrome'
import AgeGate, { AGE_GATE_INIT_SCRIPT } from '@/components/AgeGate'

// Archivo: grotesque built for dense print catalogues and instrument panels.
// Azeret Mono: squared technical mono — carries every measured quantity.
// Both ship latin-ext, which Romanian diacritics (ș ț ă î â) require.
const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  variable: '--ff-display',
  display: 'swap',
})
const azeret = Azeret_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--ff-mono',
  display: 'swap',
})

const DIRECTION_CONTRACT = `<!--
impeccable direction contract · seed b4c07f49

THESIS: Purity is the only thing being sold, so the site is the certificate
rather than a brochure about one. Refuses the category's dark-glass-and-glow
product hero.

OWN-WORLD: Lab-paper ground, graphite ink, hairline rules, square corners.
Archivo heavy against Azeret Mono data. One UV-violet signal, one hazard
yellow, no third hue, no gradient, no glow, and no glassmorphism in the UI
surface. The specimen itself is real borosilicate glass, lit neutrally.

STORY: A buyer who already knows the compound reads the catalogue's measured
purity, delivery and documentation in the first screen, then reaches a
ruled catalogue where price and stock sit on every module.

FIRST VIEWPORT: Left — record header, headline, ruled spec table, two square
controls. Right — the vial as a live technical diagram with hairline callouts
tracking it. A 90–100 purity axis, drawn to scale, closes the viewport.

FORM: Analytical record; candidate 1 of the grounded list, pinned by the user
over roll index 4. Seed key b4c07f49.

FINISH: unreviewed and undocumented is unfinished; this build ends with the
finish review, the verdict, DESIGN.md, and every shipping raster carrying its
provenance.
-->`

export const metadata: Metadata = {
  title: {
    default: 'PeptideResearch.ro – Peptide de Înaltă Puritate pentru Cercetare',
    template: '%s | PeptideResearch.ro',
  },
  description:
    'Cumpără peptide de înaltă puritate în România: BPC-157, Semax, Selank, GHK-Cu, Retatrutida, Klow. Livrare rapidă, certificate de analiză HPLC.',
  keywords: [
    'peptide romania',
    'cumpara peptide',
    'BPC-157 romania',
    'Semax romania',
    'Selank romania',
    'GHK-Cu romania',
    'Retatrutida romania',
    'peptide cercetare',
    'peptideresearch',
  ],
  robots: 'index, follow',
  openGraph: {
    siteName: 'PeptideResearch.ro',
    locale: 'ro_RO',
    type: 'website',
  },
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#edeee9' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1113' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ro"
      suppressHydrationWarning
      className={`h-full ${archivo.variable} ${azeret.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: AGE_GATE_INIT_SCRIPT }} />
      </head>
      <body className="text-ink flex min-h-full flex-col">
        <div hidden dangerouslySetInnerHTML={{ __html: DIRECTION_CONTRACT }} />
        <ThemeProvider>
          {/* Landing-only chrome: the graph-paper ground and the 3D vial stage. */}
          <PageChrome />
          <CartProvider>
            <Navbar />
            <div className="relative z-10 flex flex-grow flex-col">
              <main className="flex-grow">{children}</main>
              <Footer />
            </div>
          </CartProvider>
          <AgeGate />
        </ThemeProvider>
      </body>
    </html>
  )
}
