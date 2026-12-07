'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'

const STORAGE_KEY = 'pr-age-ok'

// Runs in <head> before paint: if the visitor already confirmed, flag <html>
// so the server-rendered gate is hidden by CSS and never flashes.
export const AGE_GATE_INIT_SCRIPT = `
(function() {
  try {
    if (localStorage.getItem('${STORAGE_KEY}') === '1') document.documentElement.setAttribute('data-age-ok', '');
  } catch (e) {}
})();
`

function readStored() {
  try { return localStorage.getItem(STORAGE_KEY) === '1' } catch { return false }
}
const noopSubscribe = () => () => {}

export default function AgeGate() {
  const pathname = usePathname()
  // Server snapshot is "not accepted" so SSR always ships the gate; the head
  // script + CSS hide it pre-paint for returning visitors.
  const stored = useSyncExternalStore(noopSubscribe, readStored, () => false)
  const [justAccepted, setJustAccepted] = useState(false)
  const [checked, setChecked] = useState(false)
  const accepted = stored || justAccepted

  const skip = pathname.startsWith('/admin')
  const open = !accepted && !skip

  useEffect(() => {
    if (!open || document.documentElement.hasAttribute('data-age-ok')) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  if (!open) return null

  function confirm() {
    if (!checked) return
    try { localStorage.setItem(STORAGE_KEY, '1') } catch {}
    document.documentElement.setAttribute('data-age-ok', '')
    setJustAccepted(true)
  }

  return (
    <div
      className="age-gate fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[var(--ground)]/95"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="sheet w-full max-w-md overflow-hidden">
        <div className="tab tab-hazard justify-between">
          <span>Acces restricționat</span>
          <span>18+</span>
        </div>
        <div className="p-6 sm:p-8">
        <h2 id="age-gate-title" className="display text-ink text-3xl mb-4">
          Confirmă vârsta
        </h2>
        <p className="text-sm text-[var(--ink-2)] mb-6">
          Acest site este destinat exclusiv persoanelor cu vârsta de cel puțin 18 ani. Produsele
          sunt destinate exclusiv cercetării de laborator și nu sunt pentru consum uman.
        </p>

        <label className="flex items-start gap-3 cursor-pointer mb-6 select-none">
          <input
            type="checkbox"
            checked={checked}
            onChange={e => setChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 flex-shrink-0 accent-[var(--signal)] cursor-pointer"
          />
          <span className="text-sm text-ink">
            Confirm că am împlinit vârsta de 18 ani și accept{' '}
            <a href="/termeni" target="_blank" className="underline hover:text-[var(--signal)]">termenii și condițiile</a>.
          </span>
        </label>

        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <a href="https://www.google.com" className="btn flex-1">
            Ieși
          </a>
          <button
            type="button"
            onClick={confirm}
            disabled={!checked}
            className="btn btn-signal flex-1"
          >
            Continuă
          </button>
        </div>
        </div>
      </div>
    </div>
  )
}
