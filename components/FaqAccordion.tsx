'use client'

import { useState } from 'react'

const faqs = [
  { q: 'Ist BauPro kostenlos?', a: 'Ja – BauPro ist aktuell kostenlos in der Beta-Phase. Alle Features sind ohne Einschränkungen nutzbar.' },
  { q: 'Auf welchen Geräten läuft BauPro?', a: 'BauPro ist eine native iOS-App für iPhone. Eine iPad- und Web-Version sind in Planung.' },
  { q: 'Werden meine Daten sicher gespeichert?', a: 'Alle Daten werden verschlüsselt in der Cloud gespeichert (Supabase/PostgreSQL). Backups erfolgen automatisch.' },
  { q: 'Kann ich mein Team einladen?', a: 'Ja – du kannst Teammitglieder per E-Mail einladen. Alle teilen dieselbe Firmendatenbank.' },
  { q: 'Wie erstelle ich ein PDF?', a: 'In der Detailansicht eines Angebots oder einer Rechnung einfach auf "PDF" tippen. Das Dokument kann direkt geteilt oder gespeichert werden.' },
  { q: 'Gibt es eine Datenschutzerklärung?', a: 'Ja – wir erheben nur die Daten die für den Betrieb der App notwendig sind. Keine Weitergabe an Dritte.' },
]

export default function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div className="flex flex-col gap-2">
      {faqs.map((faq, i) => (
        <div key={i} className="rounded-2xl overflow-hidden transition-all"
          style={{ background: 'var(--surface)', border: `1px solid ${open === i ? 'rgba(200,255,0,0.2)' : 'var(--stroke)'}` }}>
          <button className="w-full flex items-center justify-between px-6 py-4 text-left"
            onClick={() => setOpen(open === i ? null : i)}>
            <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{faq.q}</span>
            <span className="text-lg transition-transform ml-4" style={{ color: 'var(--accent)', transform: open === i ? 'rotate(45deg)' : 'none' }}>+</span>
          </button>
          {open === i && (
            <div className="px-6 pb-4">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>{faq.a}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
