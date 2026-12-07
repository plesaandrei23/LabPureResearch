import type { Metadata } from 'next'
import { createServerSupabase } from '@/lib/supabase-server'
import ProductCard from '@/components/ProductCard'

export const metadata: Metadata = {
  title: 'Catalog Peptide',
  description:
    'Catalog complet de peptide pentru cercetare: BPC-157, Semax, Selank, GHK-Cu, Retatrutida, Klow. Certificate HPLC, livrare în România.',
}

async function getProducts() {
  const supabase = await createServerSupabase()
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('name')
  return data ?? []
}

export default async function ProdusePage() {
  const products = await getProducts()
  const inStock = products.filter((p) => p.stock > 0).length

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pt-28 pb-24 sm:px-8 lg:px-10 lg:pt-32">
      {/* The catalogue carries 22 buy controls, so the legal boundary belongs
          here as prominently as on the landing page — not only in footer
          fine print several thousand pixels below. */}
      <aside className="bg-hazard text-hazard-ink mb-8 flex items-start gap-3 px-4 py-3">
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
      </aside>

      <div className="border-rule-2 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b pb-6">
        <div>
          <h1 className="display text-[clamp(2.2rem,5vw,3.8rem)]">
            Peptide pentru cercetare
          </h1>
          <p className="text-ink-2 mt-4 max-w-[62ch] text-[0.9375rem] leading-relaxed">
            Kit-uri complete cu apă bacteriostatică și seringă inclusă. Certificate HPLC
            la cerere.
          </p>
        </div>
        <dl className="flex gap-8">
          <div>
            <dt className="field">Compuși</dt>
            <dd className="value mt-1 text-[1.5rem] leading-none font-semibold">
              {products.length}
            </dd>
          </div>
          <div>
            <dt className="field">În stoc</dt>
            <dd className="value mt-1 text-[1.5rem] leading-none font-semibold">
              {inStock}
            </dd>
          </div>
        </dl>
      </div>

      {products.length > 0 ? (
        <div className="border-rule mt-8 grid grid-cols-2 overflow-hidden rounded-[var(--radius)] border-t border-l lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="border-rule mt-8 rounded-[var(--radius)] border px-6 py-24 text-center">
          <p className="field">Catalog indisponibil</p>
          <p className="text-ink-2 mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed">
            Produsele vor apărea după configurarea Supabase.
          </p>
        </div>
      )}
    </div>
  )
}
