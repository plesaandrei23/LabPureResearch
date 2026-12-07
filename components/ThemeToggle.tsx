'use client'

import { useTheme } from './ThemeProvider'

export default function ThemeToggle() {
  const { theme, resolved, setTheme } = useTheme()
  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
  const label =
    theme === 'system' ? `Sistem (${resolved})` : theme === 'dark' ? 'Întunecat' : 'Luminat'

  return (
    <button
      onClick={() => setTheme(next)}
      title={`Temă: ${label}. Apasă pentru a schimba.`}
      aria-label={`Schimbă tema. Curent: ${label}`}
      className="border-rule hover:border-signal hover:text-signal inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
    >
      {theme === 'system' ? <SystemIcon /> : resolved === 'dark' ? <MoonIcon /> : <SunIcon />}
    </button>
  )
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden {...stroke}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.4v2.2M12 19.4v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.4 12h2.2M19.4 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </svg>
  )
}
function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M20.6 13.4A8.6 8.6 0 1 1 10.6 3.4a6.8 6.8 0 0 0 10 10Z" />
    </svg>
  )
}
function SystemIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden {...stroke}>
      <rect x="3.2" y="4.4" width="17.6" height="11.4" />
      <path d="M8.4 19.6h7.2M12 15.8v3.8" />
    </svg>
  )
}
