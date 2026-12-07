'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * A plotter drawing a line, not a card fading up.
 *
 * The element is fully visible by default — the animation only ever *adds* a
 * wipe once the element is observed, so a failed observer, a disabled
 * animation, or a printed page still shows the content.
 */
export default function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'section' | 'article' | 'li'
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.style.animationDelay = `${delay}s`
        el.classList.add('trace')
        io.disconnect()
      },
      { rootMargin: '0px 0px -12% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [delay])

  // @ts-expect-error — polymorphic tag, ref type widens correctly at runtime
  return <Tag ref={ref} className={className}>{children}</Tag>
}
