import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase-server'
import AddToCartButton from './AddToCartButton'
import { formatPurity, displayName } from '@/lib/format'

type Props = { params: Promise<{ slug: string }> }

async function getProduct(slug: string) {
  const supabase = await createServerSupabase()
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()
  return data
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return { title: 'Produs negăsit' }
  return {
    title: displayName(product.name),
    description: product.short_desc ?? product.description ?? undefined,
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) notFound()

  const purity = formatPurity(product.purity)
  const outOfStock = product.stock === 0
  const isKit = /\bkit\b/i.test(product.name)

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pt-24 pb-24 sm:px-8 lg:px-10 lg:pt-28">
      <nav aria-label="Firimituri" className="label flex items-center gap-2 py-4">
        <Link href="/" className="hover:text-signal transition-colors">
          Acasă
        </Link>
        <span aria-hidden className="text-rule-2">
          /
        </span>
        <Link href="/produse" className="hover:text-signal transition-colors">
          Produse
        </Link>
        <span aria-hidden className="text-rule-2">
          /
        </span>
        <span className="text-ink">{displayName(product.name)}</span>
      </nav>

      <div className="border-rule-2 grid grid-cols-12 border-t pt-0">
        {/* specimen */}
        <div className="border-rule col-span-12 border-b lg:col-span-6 lg:border-r lg:border-b-0">
          <div className="tab">
            <span>{product.category || 'Peptidă'}</span>
            <span className="ml-auto">{outOfStock ? 'Epuizat' : 'În stoc'}</span>
          </div>
          <div className="bg-plate relative aspect-square">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                className="object-contain mix-blend-multiply p-10"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="text-plate-ink flex h-full items-center justify-center">
                <svg
                  className="h-16 w-16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.8"
                  aria-hidden
                >
                  <path d="M9 2h6M10 2v5.2L5.6 18.4A2.4 2.4 0 0 0 7.8 22h8.4a2.4 2.4 0 0 0 2.2-3.6L14 7.2V2" />
                  <path d="M7.4 14h9.2" />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* record */}
        <div className="col-span-12 px-0 lg:col-span-6 lg:pl-10">
          <h1 className="display mt-6 text-[clamp(1.9rem,4vw,3rem)] lg:mt-2">
            {displayName(product.name)}
          </h1>

          <dl className="mt-8 max-w-[36rem]">
            <div className="spec-row">
              <dt className="field pt-1">Preț</dt>
              <dd className="flex items-baseline gap-1.5">
                <span className="value text-[1.75rem] leading-none font-semibold">
                  {product.price.toFixed(2)}
                </span>
                <span className="text-ink-3 text-[0.75rem] font-medium">RON</span>
              </dd>
            </div>
            {/* Always rendered. Purity is the field this site exists to sell,
                so a lot without a recorded figure ships a visible em-dash, not
                a silently missing row. */}
            <div className="spec-row">
              <dt className="field pt-1">Puritate</dt>
              <dd className="value text-[1.0625rem] font-semibold">
                {purity ? `${purity} HPLC` : '—'}
              </dd>
            </div>
            <div className="spec-row">
              <dt className="field pt-1">Disponibilitate</dt>
              <dd
                className={`value text-[1.0625rem] font-semibold ${
                  outOfStock ? 'text-[var(--destructive)]' : ''
                }`}
              >
                {outOfStock ? 'Stoc epuizat' : `${product.stock} în stoc`}
              </dd>
            </div>
            <div className="spec-row">
              <dt className="field pt-1">Formă</dt>
              <dd className="text-[0.9375rem]">Pulbere liofilizată, flacon steril</dd>
            </div>
            {/* Only products actually sold as kits carry the kit contents.
                Asserting bacteriostatic water and syringes for a plain blend
                is a build-authored claim about what is in the box. */}
            {isKit && (
              <div className="spec-row">
                <dt className="field pt-1">Conținut kit</dt>
                <dd className="text-[0.9375rem]">
                  <ul className="space-y-1">
                    <li>Peptidă liofilizată (doza indicată)</li>
                    <li>Apă bacteriostatică 3 ml</li>
                    <li>Seringi de reconstituire</li>
                  </ul>
                </dd>
              </div>
            )}
          </dl>

          {product.description && (
            <div className="border-rule text-ink-2 mt-8 border-t pt-6 text-[0.9375rem] leading-relaxed">
              {product.description}
            </div>
          )}

          <AddToCartButton product={product} />
        </div>
      </div>

      <p className="bg-hazard text-hazard-ink mt-10 px-4 py-3 text-[0.8125rem] leading-snug font-medium">
        <span className="font-bold tracking-wide uppercase">Avertisment:</span> Produs
        destinat exclusiv cercetării în laborator. Nu este destinat consumului uman.
        Minim 18 ani.
      </p>
    </div>
  )
}
