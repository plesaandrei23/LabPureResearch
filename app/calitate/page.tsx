import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Calitate & Certificate',
  description:
    'Standardele de calitate PeptideResearch.ro: puritate HPLC, certificate de analiză, stocare și livrare.',
}

const ENTRIES: { field: string; title: string; desc: string; readout: string; unit: string }[] = [
  {
    field: 'Analiză',
    title: 'Certificat de Analiză (CoA)',
    desc: 'La fiecare comandă poți solicita certificatul de analiză aferent lotului livrat. Documentul include: puritate HPLC, masa moleculară verificată, număr lot.',
    readout: '99%+',
    unit: 'puritate HPLC',
  },
  {
    field: 'Stocare',
    title: 'Liofilizare & Stocare',
    desc: 'Toate peptidele sunt livrate sub formă liofilizată, în flacoane sterile sigilate. Temperatura recomandată: −20°C. Stabilitate: 24 luni de la data fabricației.',
    readout: '−20 °C',
    unit: '24 luni stabilitate',
  },
  {
    field: 'Transport',
    title: 'Transport',
    desc: 'Livrare prin curier în 2–5 zile lucrătoare. Produsele sunt ambalate cu grijă pentru a ajunge intacte la destinație.',
    readout: '2–5',
    unit: 'zile lucrătoare',
  },
  {
    field: 'Asistență',
    title: 'Ajutor la fiecare pas',
    desc: 'Echipa PeptideResearch.ro este mereu la dispoziția ta. Te ajutăm cu orice întrebare legată de produse, comenzi si livrare. Nu ezita să ne contactezi!',
    // No readout: this entry has no measured quantity, and filling the slot
    // with a hollow number to keep the template tidy is worse than a gap.
    readout: '',
    unit: 'suport în limba română',
  },
]

export default function CalitatePage() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pt-28 pb-24 sm:px-8 lg:px-10 lg:pt-32">
      <div className="border-rule-2 border-b pb-8">
        <h1 className="display max-w-[16ch] text-[clamp(2.2rem,5.4vw,4.2rem)]">
          Calitate verificată
        </h1>
        <p className="text-ink-2 mt-5 max-w-[62ch] text-[1.0625rem] leading-relaxed">
          Fiecare produs este verificat riguros înainte de livrare.
        </p>
      </div>

      <div>
        {ENTRIES.map((e) => (
          <div
            key={e.title}
            className="border-rule grid grid-cols-12 items-start gap-x-6 gap-y-3 border-b py-8"
          >
            <div className="col-span-12 sm:col-span-2">
              <span className="field">{e.field}</span>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-5">
              <h2 className="text-[1.125rem] font-semibold tracking-tight">{e.title}</h2>
              <p className="text-ink-2 mt-2 max-w-[58ch] text-[0.9375rem] leading-relaxed">
                {e.desc}
              </p>
            </div>
            <div className="col-span-12 sm:col-span-4 sm:text-right lg:col-start-10 lg:col-end-13">
              {e.readout && (
                <div className="value text-[1.625rem] leading-none font-semibold">
                  {e.readout}
                </div>
              )}
              <div className={`field ${e.readout ? 'mt-1.5' : ''}`}>{e.unit}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="bg-hazard text-hazard-ink mt-12 p-6 sm:p-8">
        <h2 className="text-[1.0625rem] font-bold tracking-tight">
          Avertisment obligatoriu
        </h2>
        <p className="mt-3 max-w-[76ch] text-[0.9375rem] leading-relaxed">
          Produsele furnizate de PeptideResearch.ro sunt destinate{' '}
          <strong className="font-bold">exclusiv cercetării în laborator</strong>. Nu sunt
          aprobate pentru uz uman, veterinar sau alimentar. Utilizarea necorespunzătoare
          este responsabilitatea exclusivă a cumpărătorului. Minim 18 ani.
        </p>
      </section>
    </div>
  )
}
