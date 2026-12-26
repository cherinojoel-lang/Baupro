import Link from 'next/link'

export default function ImpressumPage() {
  return (
    <div className="min-h-screen px-6 py-24" style={{ background: 'var(--background)' }}>
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-sm mb-8 inline-block" style={{ color: 'var(--text3)' }}>← Zurück</Link>
        <h1 className="text-4xl font-black tracking-tighter mb-12">Impressum</h1>

        <div className="flex flex-col gap-8" style={{ color: 'var(--text2)' }}>
          <section>
            <h2 className="text-sm font-semibold mb-2 uppercase tracking-widest" style={{ color: 'var(--text3)' }}>Angaben gemäß § 5 TMG</h2>
            <p>Luca Francesco Tecce<br />
            E-Mail: lftecce@gmail.com</p>
          </section>

          <section>
            <h2 className="text-sm font-semibold mb-2 uppercase tracking-widest" style={{ color: 'var(--text3)' }}>Verantwortlich für den Inhalt</h2>
            <p>Luca Francesco Tecce</p>
          </section>

          <section>
            <h2 className="text-sm font-semibold mb-2 uppercase tracking-widest" style={{ color: 'var(--text3)' }}>Haftungsausschluss</h2>
            <p className="text-sm leading-relaxed">
              Die Inhalte dieser Website wurden mit größtmöglicher Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden. BauPro befindet sich in der Beta-Phase.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold mb-2 uppercase tracking-widest" style={{ color: 'var(--text3)' }}>Datenschutz</h2>
            <p className="text-sm leading-relaxed">
              Bei der Nutzung von BauPro werden ausschließlich die für den Betrieb notwendigen Daten gespeichert (E-Mail-Adresse, Firmendaten, Angebote und Rechnungen). Daten werden nicht an Dritte weitergegeben. Die Datenspeicherung erfolgt über Supabase (EU-Server).
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
