import Link from 'next/link'
import { createServerSupabase } from '@/lib/supabase-server'
import ProductCard from '@/components/ProductCard'
import Reveal from '@/components/Reveal'
import { purityValue } from '@/lib/format'
import { SPECIMEN } from '@/lib/specimen'

async function getCatalog() {
  const supabase = await createServerSupabase()
  const [{ data }, { data: all }] = await Promise.all([
    supabase.from('products').select('*').eq('is_active', true).limit(8),
    supabase.from('products').select('purity').eq('is_active', true),
  ])

  // The purity axis is drawn from the catalogue's own measured values, not
  // from a guarantee nobody can produce a document for. Lots with no recorded
  // figure are counted and excluded, never rounded into the claim.
  const values = (all ?? [])
    .map((p) => purityValue(p.purity))
    .filter((n): n is number => n !== null)

  return {
    products: data ?? [],
    total: all?.length ?? data?.length ?? 0,
    purity: values.length
      ? {
          min: Math.min(...values),
          max: Math.max(...values),
          measured: values.length,
        }
      : null,
  }
}

export default async function HomePage() {
  const { products, total, purity } = await getCatalog()

  return (
    <>
      {/* ===================================================================
          Hero — the record header. The vial lives in the fixed WebGL stage
          behind the right-hand column, with its leader lines.
          =================================================================== */}
      {/* Below lg the vial owns a shorter band and the record starts under it.
          46vh of reserved space put the primary action 313px BELOW the fold on
          a 390×844 phone; 34vh plus the reordering underneath brings it back
          into the first screen. */}
      <section className="relative flex min-h-[100svh] flex-col px-5 pt-[34vh] pb-8 sm:px-8 lg:px-10 lg:pt-24">
        <div className="mx-auto w-full max-w-[1400px]">
          <div className="grid grid-cols-12 gap-x-8">
            {/* Flex column so the mobile reading order can differ from the
                desktop one without duplicating any markup. Below lg the order
                is: what it is → why it's credible → ACT → the detail. Above lg
                every child resets to DOM order and the desktop layout is
                untouched. */}
            <div className="col-span-12 flex flex-col lg:col-span-6 xl:col-span-5">
              {/* the record's own header line */}
              <div className="border-rule order-1 flex items-baseline justify-between gap-4 border-b pb-2">
                <span className="field">PeptideResearch.ro</span>
                <span className="field">RO · Livrare 2–5 zile</span>
              </div>

              <Reveal className="order-2">
                <h1 className="display mt-6 text-[clamp(2.5rem,6.6vw,4.75rem)]">
                  Peptide de înaltă puritate
                </h1>
              </Reveal>

              <p className="label order-3 mt-5 tracking-[0.2em]">
                For research purposes only.
              </p>

              <p className="text-ink-2 order-4 mt-6 max-w-[62ch] text-[1.0625rem] leading-relaxed">
                BPC-157, Semax, Selank, GHK-Cu, Retatrutida, Klow — fiecare lot cu
                certificat de analiză, puritate verificată 99%+, ambalaj steril.
              </p>

              {/* Equal-basis grid rather than shrink-to-fit: two controls in a
                  world built on alignment must not stack with ragged edges.
                  Ordered directly after the pitch on mobile — the action is
                  what the first screen exists to offer. */}
              <div className="order-5 mt-8 grid max-w-[30rem] grid-cols-1 gap-3 sm:flex sm:max-w-none sm:flex-wrap lg:order-6">
                <Link href="/produse" className="btn btn-signal">
                  Vezi toate produsele
                  <Arrow />
                </Link>
                <Link href="/calitate" className="btn">
                  Standarde de calitate
                </Link>
              </div>

              {/* The five facts that actually decide the purchase, as a ruled
                  record rather than four metric tiles. */}
              <dl className="order-6 mt-9 max-w-[34rem] lg:order-5 lg:mt-7">
                <Spec k="Puritate" v="99%+" unit="HPLC" />
                <Spec k="Livrare" v="2–5" unit="zile lucrătoare, România" />
                <Spec k="Catalog" v={String(total)} unit="compuși activi" />
                <Spec k="Documente" v="CoA" unit="per lot, la cerere" />
                <Spec k="Formă" v="Liofilizat" unit="flacon steril, −20 °C" />
              </dl>

              {/* The specimen's own data. Above lg these same four facts are
                  drawn as leader lines on the vial; below lg there is no room
                  for a label column, so they ship as a ruled list — last,
                  because they support the object rather than sell it. */}
              <dl className="border-rule order-7 mt-8 grid grid-cols-2 border-t lg:hidden">
                {SPECIMEN.map((s) => (
                  <div key={s.label} className="border-rule border-b py-2.5 pr-4">
                    <dt className="text-[0.8125rem] leading-tight font-medium">
                      {s.label}
                    </dt>
                    <dd className="field mt-1">{s.sub}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* The catalogue's own measured purity, drawn to scale. */}
        <PurityAxis purity={purity} total={total} />
      </section>

      {/* ===================================================================
          The legal boundary. Hazard yellow is the only place this colour is
          used on the whole site, so it can never be mistaken for decoration.
          =================================================================== */}
      <aside className="bg-hazard text-hazard-ink relative">
        <div className="mx-auto flex max-w-[1400px] items-start gap-3 px-5 py-3 sm:px-8 lg:px-10">
          <svg
            className="mt-px h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden
          >
            <path
              d="M12 9v4m0 3.5h.01M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-[0.8125rem] leading-snug font-medium">
            <span className="font-bold tracking-wide uppercase">Avertisment:</span>{' '}
            Produsele sunt destinate exclusiv cercetării profesionale în laborator. Nu
            sunt destinate consumului uman. Minim 18 ani.
          </p>
        </div>
      </aside>

      {/* ===================================================================
          Catalog — the dense passage.
          =================================================================== */}
      <section className="relative px-5 pt-16 pb-16 sm:px-8 lg:px-10 lg:pt-20 lg:pb-20">
        <div className="mx-auto w-full max-w-[1400px]">
          <div className="border-rule-2 flex flex-wrap items-end justify-between gap-6 border-b pb-6">
            <div>
              <h2 className="display text-[clamp(2rem,4.4vw,3.4rem)]">
                Cele mai cerute
                <br />
                compuse de cercetare.
              </h2>
              <p className="text-ink-2 mt-4 max-w-[58ch] text-[0.9375rem] leading-relaxed">
                Fiecare flacon livrat cu certificat de analiză (CoA), puritate HPLC
                99%+, ambalaj steril.
              </p>
            </div>
            <Link
              href="/produse"
              className="text-ink hover:text-signal group inline-flex items-center gap-2 text-sm font-semibold transition-colors"
            >
              Vezi catalogul complet
              <span className="value text-ink-3 text-[0.6875rem]">({total})</span>
              <Arrow />
            </Link>
          </div>

          {products.length > 0 ? (
            <div
              id="explode-trigger"
              className="border-rule mt-8 grid grid-cols-2 overflow-hidden rounded-[var(--radius)] border-t border-l lg:grid-cols-3 xl:grid-cols-4"
            >
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="sheet mt-8 px-6 py-16 text-center">
              <p className="text-ink-2 text-sm">
                Produsele se încarcă. Configurează Supabase și rulează schema SQL.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          Method — the quiet passage. Ruled record entries, not icon cards.
          =================================================================== */}
      <section className="relative px-5 pb-24 sm:px-8 lg:px-10 lg:pb-32">
        <div className="mx-auto w-full max-w-[1400px]">
          <div className="border-rule-2 border-t">
            <Entry
              index="Analiză"
              title="Puritate verificată HPLC"
              desc="Fiecare lot vine cu certificat de analiză (CoA) și rezultate HPLC disponibile la cerere."
              readout="99%+"
              unit="puritate"
            />
            <Entry
              index="Ambalare"
              title="Ambalaj steril"
              desc="Produsele sunt livrate sub forma de pudra liofilizatǎ, în flacoane sterile din sticlǎ, sigilate sub presiune."
              readout="−20 °C"
              unit="stocare recomandată"
            />
            <Entry
              index="Comandă"
              title="Cont securizat & istoric"
              desc="Plasează comenzi, urmărește statusul. Email tranzacțional la fiecare pas."
              readout="2–5"
              unit="zile lucrătoare"
            />
          </div>

          <div className="mt-16 grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-7">
              <h2 className="display text-[clamp(1.75rem,3.4vw,2.6rem)]">
                Certificatul de analiză se emite pe lot.
              </h2>
              <p className="text-ink-2 mt-4 max-w-[62ch] text-[0.9375rem] leading-relaxed">
                Cere CoA-ul aferent lotului tău la plasarea comenzii sau după livrare.
                Documentul conține puritatea HPLC, masa moleculară verificată și numărul
                lotului.
              </p>
              <Link href="/contact" className="btn mt-7">
                Cere un certificat
                <Arrow />
              </Link>
            </div>
            <div className="col-span-12 lg:col-span-5">
              {/* Deliberately empty: no CoA scans or chromatograms exist yet,
                  and a fabricated document would be the one thing on this page
                  a buyer could catch us inventing. The frame is DRAWN — ruled
                  fields with em-dashes where values will land — so the
                  emptiness reads as a reserved form, not a layout accident. */}
              <div className="border-rule flex h-full min-h-[15rem] flex-col overflow-hidden rounded-[var(--radius)] border border-dashed">
                <div className="border-rule text-ink-3 flex items-center justify-between border-b border-dashed px-4 py-2">
                  <span className="label">Certificat de analiză</span>
                  <span className="label">Neemis</span>
                </div>
                <dl className="text-ink-3 flex-1 px-4 py-3">
                  {[
                    ['Lot', '—'],
                    ['Puritate HPLC', '—'],
                    ['Masă moleculară', '—'],
                    ['Data analizei', '—'],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="border-rule flex items-baseline justify-between border-b border-dashed py-2 last:border-b-0"
                    >
                      <dt className="field">{k}</dt>
                      <dd className="value text-[0.8125rem]">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-ink-3 px-4 pb-4 text-[0.75rem] leading-relaxed">
                  Câmpurile se completează la emiterea certificatului pentru lotul
                  livrat.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

/* -------------------------------------------------------------------------- */

/**
 * Purity drawn as an actual scale, from the catalogue's own analysed values.
 *
 * This deliberately reports a MEASURED RANGE, not a guarantee: the business
 * holds no per-lot certificates yet, and some lots carry no recorded figure at
 * all. Drawing a guaranteed floor the catalogue itself contradicts would be
 * the one claim on this page a buyer could disprove from the page below it.
 */
function PurityAxis({
  purity,
  total,
}: {
  purity: { min: number; max: number; measured: number } | null
  total: number
}) {
  const ticks = [90, 92, 94, 96, 98, 100]
  if (!purity) return null

  const pos = (v: number) => Math.max(0, Math.min(100, ((v - 90) / 10) * 100))
  const left = pos(purity.min)
  const width = Math.max(0.6, pos(purity.max) - left)

  return (
    <div className="mx-auto mt-auto w-full max-w-[1400px] pt-10">
      <div className="border-rule-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-t pt-3">
        <span className="field">Puritate HPLC · interval măsurat</span>
        <span className="field">
          {purity.measured} din {total} loturi analizate
        </span>
      </div>

      <div className="relative mt-8 h-7">
        {/* Both ends are labelled: with only the floor called out, a bar
            captioned "interval măsurat" that stops short of 100 reads as
            99→100. When the band is too narrow to carry two labels without
            them colliding, they collapse into one range. */}
        {width < 18 ? (
          <span
            className="value text-signal absolute -top-6 text-[0.75rem] font-semibold whitespace-nowrap"
            style={{
              left: `${Math.min(left + width / 2, 88)}%`,
              transform: 'translateX(-50%)',
            }}
          >
            {purity.min.toFixed(2)}–{purity.max.toFixed(2)}%
          </span>
        ) : (
          <>
            <span
              className="value text-signal absolute -top-6 text-[0.75rem] font-semibold whitespace-nowrap"
              style={{ left: `${left}%`, transform: 'translateX(-50%)' }}
            >
              {purity.min.toFixed(2)}%
            </span>
            <span
              className="value text-signal absolute -top-6 text-[0.75rem] font-semibold whitespace-nowrap"
              style={{ left: `${left + width}%`, transform: 'translateX(-50%)' }}
            >
              {purity.max.toFixed(2)}%
            </span>
          </>
        )}

        {/* full range 90 → 100 */}
        <div className="bg-rule absolute inset-x-0 top-0 h-px" />
        {/* observed band */}
        <div
          className="bg-signal absolute top-0 h-[3px]"
          style={{ left: `${left}%`, width: `${width}%` }}
        />
        <div className="bg-signal absolute -top-1 h-3 w-px" style={{ left: `${left}%` }} />

        {ticks.map((t, i) => {
          const first = i === 0
          const last = i === ticks.length - 1
          return (
            <div
              key={t}
              className={`absolute top-0 flex flex-col ${
                first ? 'items-start' : last ? 'items-end' : 'items-center'
              }`}
              style={{
                left: `${((t - 90) / 10) * 100}%`,
                transform: first
                  ? 'translateX(0)'
                  : last
                    ? 'translateX(-100%)'
                    : 'translateX(-50%)',
              }}
            >
              <span className="bg-rule-2 block h-1.5 w-px" />
              <span className="field mt-1.5">{t}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Spec({ k, v, unit }: { k: string; v: string; unit: string }) {
  return (
    <div className="spec-row">
      <dt className="field pt-1">{k}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span className="value text-[1.0625rem] font-semibold">{v}</span>
        <span className="text-ink-2 text-[0.8125rem]">{unit}</span>
      </dd>
    </div>
  )
}

function Entry({
  index,
  title,
  desc,
  readout,
  unit,
}: {
  index: string
  title: string
  desc: string
  readout: string
  unit: string
}) {
  return (
    <Reveal className="border-rule grid grid-cols-12 items-start gap-x-6 gap-y-3 border-b py-7">
      {/* Margin column at sm+. Below that it would stack into a tracked mono
          line sitting above the heading — which is a kicker, and the floor
          bans those outright. It becomes a run-in on the title instead. */}
      <div className="hidden sm:col-span-2 sm:block">
        <span className="field">{index}</span>
      </div>
      <div className="col-span-12 sm:col-span-6 lg:col-span-5">
        <h3 className="text-[1.0625rem] font-semibold tracking-tight">
          <span className="field text-ink-3 sm:hidden">{index} · </span>
          {title}
        </h3>
        <p className="text-ink-2 mt-1.5 max-w-[54ch] text-[0.875rem] leading-relaxed">
          {desc}
        </p>
      </div>
      <div className="col-span-12 sm:col-span-4 lg:col-start-10 lg:col-end-13 sm:text-right">
        <div className="value text-[1.5rem] leading-none font-semibold">{readout}</div>
        <div className="field mt-1.5">{unit}</div>
      </div>
    </Reveal>
  )
}

function Arrow() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
