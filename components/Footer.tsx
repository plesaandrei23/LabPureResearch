'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Logomark from './Logomark'

/** The record's footer block: ruled columns, then the legal boundary in full. */
export default function Footer() {
  const pathname = usePathname()
  if (pathname.startsWith('/admin')) return null

  return (
    <footer className="border-rule bg-sheet text-ink relative z-10 mt-auto border-t">
      <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid grid-cols-12 gap-x-8 gap-y-10">
          <div className="col-span-12 md:col-span-5">
            <div className="mb-4 flex items-center gap-3">
              <Logomark className="h-10 w-10 shrink-0" title="PeptideResearch.ro" />
              <p className="text-[1.0625rem] font-bold tracking-tight">
                PeptideResearch<span className="text-ink-3 font-medium">.ro</span>
              </p>
            </div>
            <p className="text-ink-2 max-w-[46ch] text-[0.875rem] leading-relaxed">
              Produse de înaltă puritate, exclusiv pentru cercetare în laborator.
            </p>
          </div>

          <FooterCol
            title="Navigare"
            links={[
              ['/produse', 'Produse'],
              ['/calitate', 'Calitate & CoA'],
              ['/contact', 'Contact'],
            ]}
          />
          <FooterCol
            title="Cont"
            links={[
              ['/cont/autentificare', 'Autentificare'],
              ['/cont/inregistrare', 'Înregistrare'],
              ['/contul-meu', 'Comenzile mele'],
            ]}
          />
          <FooterCol
            title="Legal"
            links={[
              ['/termeni', 'Termeni'],
              ['/confidentialitate', 'Confidențialitate'],
            ]}
          />
        </div>

        <div className="border-rule mt-12 border-t pt-6">
          <p className="text-ink-2 max-w-[86ch] text-[0.75rem] leading-relaxed">
            <span className="text-ink font-bold tracking-wide uppercase">
              Avertisment legal:
            </span>{' '}
            Toate produsele furnizate de PeptideResearch.ro sunt destinate exclusiv
            cercetării în laborator și nu sunt destinate consumului uman, utilizării ca
            supliment alimentar, medicament sau dispozitiv medical. Cumpărătorul confirmă
            că are cel puțin 18 ani și că utilizează produsele exclusiv în scopuri de
            cercetare.
          </p>
          <p className="label mt-6">
            © {new Date().getFullYear()} PeptideResearch.ro · Toate drepturile rezervate
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="col-span-6 md:col-span-2">
      <p className="label border-rule border-b pb-2">{title}</p>
      <ul className="mt-3 space-y-2.5">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              className="text-ink-2 hover:text-signal text-[0.875rem] transition-colors"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
