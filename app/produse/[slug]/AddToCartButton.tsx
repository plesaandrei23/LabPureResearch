'use client'

import { useCart } from '@/components/CartProvider'
import { useState } from 'react'

type Product = {
  id: string
  name: string
  slug: string
  price: number
  purity: string | null
  stock: number
}

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem, items } = useCart()
  const [added, setAdded] = useState(false)
  const inCart = items.some((i) => i.id === product.id)

  function handleAdd() {
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      purity: product.purity,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (product.stock === 0) {
    return (
      <button disabled className="btn mt-8 h-12 w-full max-w-[24rem]">
        Stoc epuizat
      </button>
    )
  }

  return (
    <button
      onClick={handleAdd}
      className={`btn mt-8 h-12 w-full max-w-[24rem] ${added || !inCart ? 'btn-signal' : ''}`}
      aria-live="polite"
    >
      {added ? (
        <>
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            aria-hidden
          >
            <path d="M4 12.5l5.2 5.2L20 6.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Adăugat în coș
        </>
      ) : inCart ? (
        'Deja în coș — adaugă din nou'
      ) : (
        'Adaugă în coș'
      )}
    </button>
  )
}
