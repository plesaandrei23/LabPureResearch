'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { useCart } from './CartProvider'
import { formatPurity, displayName } from '@/lib/format'

type Product = {
  id: string
  name: string
  slug: string
  short_desc: string | null
  purity: string | null
  price: number
  stock: number
  category: string | null
  image_url: string | null
}

/**
 * A catalog module, not a card: square corners, hairline rules shared with its
 * neighbours, a header tab that declares what the block is, and the facts a
 * buyer actually compares stacked in a fixed reading order.
 */
export default function ProductCard({ product }: { product: Product }) {
  const { addItem, items } = useCart()
  const [added, setAdded] = useState(false)
  const inCart = items.some((i) => i.id === product.id)
  const outOfStock = product.stock === 0

  function handleAdd() {
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      purity: product.purity,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  return (
    <article className="border-rule bg-sheet group relative flex flex-col border-r border-b">
      <div className={outOfStock ? 'tab tab-hazard' : 'tab'}>
        <span className="truncate">{product.category || 'Peptidă'}</span>
        <span className="ml-auto">{outOfStock ? 'Epuizat' : 'În stoc'}</span>
      </div>

      <Link
        href={`/produse/${product.slug}`}
        className="focus-visible:outline-signal block focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <div className="border-rule bg-plate relative aspect-square border-b">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-contain mix-blend-multiply p-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="text-plate-ink flex h-full items-center justify-center">
              <svg
                className="h-8 w-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden
              >
                <path d="M9 2h6M10 2v5.2L5.6 18.4A2.4 2.4 0 0 0 7.8 22h8.4a2.4 2.4 0 0 0 2.2-3.6L14 7.2V2" />
                <path d="M7.4 14h9.2" />
              </svg>
            </div>
          )}
        </div>

        <div className="px-3.5 pt-3.5 pb-2">
          <h3 className="group-hover:text-signal text-[0.875rem] leading-snug font-semibold tracking-tight transition-colors">
            {displayName(product.name)}
          </h3>
        </div>
      </Link>

      <dl className="mt-auto px-3.5 pb-3.5">
        <div className="border-rule flex items-baseline justify-between border-b py-1.5">
          <dt className="field">Puritate</dt>
          <dd className="value text-[0.75rem]">{formatPurity(product.purity) ?? '—'}</dd>
        </div>
        <div className="flex items-baseline justify-between py-2">
          <dt className="field">Preț</dt>
          <dd className="value text-[1.0625rem] font-semibold">
            {product.price.toFixed(2)}
            <span className="text-ink-3 ml-1 text-[0.6875rem] font-medium">RON</span>
          </dd>
        </div>

        <button
          onClick={handleAdd}
          disabled={outOfStock}
          // Signal-filled per client direction; `.btn-signal:hover` inverts
          // to ink-on-ground, which reads black in light mode and white in
          // dark, as asked.
          className="btn btn-signal mt-1.5 h-9 w-full px-3 text-[0.8125rem]"
        >
          {added ? (
            <>
              <Check />
              Adăugat
            </>
          ) : inCart ? (
            'În coș'
          ) : outOfStock ? (
            'Indisponibil'
          ) : (
            'Adaugă în coș'
          )}
        </button>
      </dl>
    </article>
  )
}

function Check() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      aria-hidden
    >
      <path d="M4 12.5l5.2 5.2L20 6.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
