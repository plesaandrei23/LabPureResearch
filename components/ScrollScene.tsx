'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { SPECIMEN } from '@/lib/specimen'

export interface CalloutState {
  /** viewport px, on the vial's axis */
  x: number
  y: number
  /** vial silhouette half-width in px, so the leader starts at the glass */
  r: number
  opacity: number
}

/** Copy lives in lib/specimen so the mobile list and the leaders cannot drift. */
export const CALLOUT_LABELS = SPECIMEN

const SceneImpl = dynamic<{
  pageRef: RefObject<number>
  explodeRef: RefObject<number>
  calloutsRef: RefObject<CalloutState[]>
  running: boolean
}>(() => import('./ScrollSceneImpl'), { ssr: false })

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(
      window.WebGL2RenderingContext &&
      (c.getContext('webgl2') || c.getContext('webgl'))
    )
  } catch {
    return false
  }
}

/**
 * Persistent WebGL stage for the landing page.
 *
 * `pageRef` (0 at the top of the document, 1 at the bottom) is the only channel
 * into the scene — no React re-render happens while scrolling. The scene writes
 * projected anchor positions back into `calloutsRef`, and a plain rAF loop here
 * moves the DOM leader lines. Nothing in this file re-renders per frame.
 */
export default function ScrollScene() {
  const pageRef = useRef(0)
  // 0 while the vial is intact, 1 once it has fully shattered. Driven by the
  // catalogue's arrival, not by raw page progress, so the break always lands
  // exactly as the products come into view.
  const explodeRef = useRef(0)
  const explodeStartYRef = useRef(Number.POSITIVE_INFINITY)
  const calloutsRef = useRef<CalloutState[]>(
    CALLOUT_LABELS.map(() => ({ x: 0, y: 0, r: 0, opacity: 0 }))
  )
  const [enabled, setEnabled] = useState(false)
  // Once the vial has faded out the canvas has nothing to draw, so the render
  // loop stops entirely rather than burning a GPU pass per frame for the rest
  // of the page. One state flip per hero exit, not one per frame.
  const [running, setRunning] = useState(true)
  const runningRef = useRef(true)

  const stageRef = useRef<HTMLDivElement>(null)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([])
  const labelRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (!hasWebGL()) return
    setEnabled(true)

    let raf = 0
    const recompute = () => {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const y = window.scrollY
      pageRef.current = Math.min(1, Math.max(0, y / max))

      const trigger = document.getElementById('explode-trigger')
      if (trigger) {
        const top = trigger.getBoundingClientRect().top + y
        // Anchored to the product grid: the break begins once the visitor has
        // actually started leaving the hero and is complete by the time the
        // first row of products is on screen. The floor matters — without it a
        // short page puts the start above zero scroll and the vial would be
        // partly shattered before anyone has touched the wheel.
        const vh = window.innerHeight
        const start = Math.max(vh * 0.25, top - vh * 1.15)
        const end = Math.max(start + vh * 0.5, top - vh * 0.35)
        explodeStartYRef.current = start
        explodeRef.current = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)))
      }
    }
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        recompute()
      })
    }
    recompute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    // Leader lines: driven straight off the projected anchors, never state.
    let loop = 0
    const draw = () => {
      loop = requestAnimationFrame(draw)
      const w = window.innerWidth
      const narrow = w < 1024

      // The stage is FIXED at every width. An earlier version translated it
      // with the scroll on narrow screens to keep the vial off the copy, but
      // that translation had to stop before the break so the shards would not
      // fly off above the fold — which left the bottle stuck half-off the top
      // edge for the rest of the page. Fixed at both widths means the content
      // simply scrolls over the specimen, and the break plays where it stands.
      const stage = stageRef.current
      if (stage) {
        const e = explodeRef.current
        // Keep rendering until the debris has fully dispersed, then stop the
        // loop entirely rather than burning a GPU pass for the rest of the page.
        const shouldRun = e < 1
        if (shouldRun !== runningRef.current) {
          runningRef.current = shouldRun
          setRunning(shouldRun)
        }

        stage.style.transform = ''

        // On narrow screens the copy passes directly over the specimen, so the
        // vial dims as the hero scrolls away — enough to keep text legible,
        // never so far that the break has nothing left to show.
        if (narrow) {
          const heroProgress = window.scrollY / Math.max(1, window.innerHeight)
          const dim = 1 - Math.max(0, Math.min(0.72, (heroProgress - 0.12) / 0.5))
          // ...and comes back to full as the break starts, or the shatter would
          // play out at a quarter opacity and read as nothing at all.
          const vis = Math.max(dim, Math.min(1, e / 0.15))
          stage.style.opacity = e >= 1 ? '0' : String(vis)
        } else {
          stage.style.opacity = e >= 1 ? '0' : '1'
        }
      }

      const columnX = w * 0.76
      for (let i = 0; i < calloutsRef.current.length; i++) {
        const c = calloutsRef.current[i]
        const row = rowRefs.current[i]
        const line = lineRefs.current[i]
        const label = labelRefs.current[i]
        if (!row) continue
        const startX = c.x + c.r
        const run = columnX - startX
        const visible = c.opacity > 0.01 && run > 28
        row.style.opacity = visible ? String(c.opacity) : '0'
        if (!visible) continue
        row.style.transform = `translate3d(${Math.round(startX)}px, ${Math.round(c.y)}px, 0)`
        if (line) line.style.width = `${Math.round(run)}px`
        if (label) label.style.transform = `translate3d(${Math.round(run) + 10}px, -50%, 0)`
      }
    }
    loop = requestAnimationFrame(draw)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      cancelAnimationFrame(loop)
    }
  }, [])

  if (!enabled) return null

  return (
    <div
      ref={stageRef}
      aria-hidden
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: 0 }}
    >
      <SceneImpl
        pageRef={pageRef}
        explodeRef={explodeRef}
        calloutsRef={calloutsRef}
        running={running}
      />

      {/* Technical-diagram leader lines. Hidden below lg, where the vial is
          centred and there is no room for a label column. */}
      <div className="absolute inset-0 hidden lg:block">
        {CALLOUT_LABELS.map((c, i) => (
          <div
            key={c.label}
            ref={(el) => {
              rowRefs.current[i] = el
            }}
            className="absolute top-0 left-0 opacity-0 will-change-transform"
            style={{ transition: 'opacity 260ms var(--ease)' }}
          >
            <span className="absolute top-[-2.5px] left-[-2.5px] block h-[5px] w-[5px] bg-signal" />
            <span
              ref={(el) => {
                lineRefs.current[i] = el
              }}
              className="absolute top-0 left-[3px] block h-px bg-rule-2"
            />
            <div
              ref={(el) => {
                labelRefs.current[i] = el
              }}
              className="absolute top-0 left-0 whitespace-nowrap"
            >
              <div className="text-[11px] leading-tight font-medium text-ink">{c.label}</div>
              <div className="field mt-0.5 leading-tight">{c.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
