'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import ScrollScene from './ScrollScene'

/**
 * Landing-only chrome: graph-paper ground plus the 3D vial stage.
 * Every other route sits on the flat ground colour.
 */
export default function PageChrome() {
  const pathname = usePathname()

  // Always start at the top of the record when navigating home.
  useEffect(() => {
    if (pathname === '/' && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [pathname])

  if (pathname !== '/') return null

  return (
    <>
      <div className="graticule" aria-hidden />
      <ScrollScene />
    </>
  )
}
