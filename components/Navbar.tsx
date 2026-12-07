'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { useCart } from './CartProvider'
import { createClient } from '@/lib/supabase'
import ThemeToggle from './ThemeToggle'
import Logomark from './Logomark'

/**
 * The instrument's status bar: full width, flat, one hairline underneath.
 * It always states where you are and what is in the cart — no floating pill.
 */
export default function Navbar() {
  const pathname = usePathname()
  const { count } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState<{ email?: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null))
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  if (pathname.startsWith('/admin')) return null

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  return (
    <header className="border-rule bg-ground/92 fixed inset-x-0 top-0 z-50 border-b backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-[0.9375rem] font-bold tracking-tight"
        >
          <Logomark className="h-[26px] w-[26px] shrink-0" />
          <span className="text-[0.8125rem] sm:text-[0.9375rem]">
            PeptideResearch<span className="text-ink-3 font-medium">.ro</span>
          </span>
        </Link>

        <span className="bg-rule mx-3 hidden h-5 w-px md:block" />

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink href="/produse" current={pathname.startsWith('/produse')}>
            Produse
          </NavLink>
          <NavLink href="/calitate" current={pathname === '/calitate'}>
            Calitate
          </NavLink>
          <NavLink href="/contact" current={pathname === '/contact'}>
            Contact
          </NavLink>
        </nav>

        <div className="flex-1" />

        <div className="flex items-center gap-1">
          <ThemeToggle />

          <Link
            href="/cos"
            className="border-rule hover:border-signal hover:text-signal relative inline-flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 transition-colors"
            aria-label={`Coș${count > 0 ? `, ${count} produse` : ', gol'}`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden
            >
              <path
                d="M3 4h2.2l1.8 10.4a1.6 1.6 0 0 0 1.6 1.3h7.8a1.6 1.6 0 0 0 1.6-1.3L19.4 7H6.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9.5" cy="19.5" r="1.4" />
              <circle cx="16.5" cy="19.5" r="1.4" />
            </svg>
            <span className="value text-[0.75rem] font-semibold">{count}</span>
          </Link>

          {user ? (
            <div className="ml-1 hidden items-center gap-1 sm:flex">
              <Link
                href="/contul-meu"
                className="hover:text-signal inline-flex h-9 items-center px-3 text-[0.8125rem] font-medium transition-colors"
              >
                Cont
              </Link>
              <button
                onClick={handleSignOut}
                className="text-ink-2 inline-flex h-9 items-center px-3 text-[0.8125rem] font-medium transition-colors hover:text-[var(--destructive)]"
              >
                Ieși
              </button>
            </div>
          ) : (
            <div className="ml-1 hidden items-center gap-2 sm:flex">
              <Link
                href="/cont/autentificare"
                className="hover:text-signal inline-flex h-9 items-center px-3 text-[0.8125rem] font-medium transition-colors"
              >
                Intră
              </Link>
              <Link href="/cont/inregistrare" className="btn btn-signal h-9 px-3.5 text-[0.8125rem]">
                Cont nou
              </Link>
            </div>
          )}

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Meniu"
            aria-expanded={menuOpen}
            className="border-rule hover:border-signal ml-1 inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border transition-colors md:hidden"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden
            >
              {menuOpen ? (
                <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
              ) : (
                <path d="M3.5 7h17M3.5 12h17M3.5 17h17" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-rule bg-ground border-t md:hidden">
          <div className="mx-auto max-w-[1400px] px-5 py-2 sm:px-8">
            <MobileLink href="/produse">Produse</MobileLink>
            <MobileLink href="/calitate">Calitate</MobileLink>
            <MobileLink href="/contact">Contact</MobileLink>
            {user ? (
              <>
                <MobileLink href="/contul-meu">Contul meu</MobileLink>
                <button
                  onClick={handleSignOut}
                  className="border-rule w-full border-b py-3 text-left text-[0.9375rem] font-medium text-[var(--destructive)]"
                >
                  Ieși din cont
                </button>
              </>
            ) : (
              <>
                <MobileLink href="/cont/autentificare">Autentificare</MobileLink>
                <MobileLink href="/cont/inregistrare">Înregistrare</MobileLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function NavLink({
  href,
  current,
  children,
}: {
  href: string
  current?: boolean
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`relative inline-flex h-14 items-center px-3 text-[0.8125rem] font-medium transition-colors ${
        current ? 'text-ink' : 'text-ink-2 hover:text-ink'
      }`}
    >
      {children}
      {current && <span className="bg-signal absolute inset-x-2 bottom-0 h-[2px]" />}
    </Link>
  )
}

function MobileLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="border-rule hover:text-signal block border-b py-3 text-[0.9375rem] font-medium transition-colors last:border-b-0"
    >
      {children}
    </Link>
  )
}
