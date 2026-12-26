import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import IPhoneMockup from '@/components/IPhoneMockup'
import FaqAccordion from '@/components/FaqAccordion'
import Navbar from '@/components/Navbar'

const features = [
  { icon: '📄', title: 'Angebote in Sekunden', desc: 'Professionelle Angebote mit Positionen, Rabatten und automatischer MwSt-Berechnung.' },
  { icon: '🧾', title: 'Rechnungen auf Knopfdruck', desc: 'Angebot angenommen? Mit einem Tap zur fertigen Rechnung. PDF direkt aus der App.' },
  { icon: '🏗️', title: 'Baustellen im Blick', desc: 'Verwalte Projekte, weise Dokumente zu und behalte den Status jeder Baustelle im Überblick.' },
  { icon: '👥', title: 'Team & Kunden', desc: 'Lade Kollegen ein, pflege deinen Kundenstamm und greife überall auf deine Daten zu.' },
  { icon: '📊', title: 'Smart Dashboard', desc: 'Offene Angebote, fällige Rechnungen, Baustellen – immer den Überblick behalten.' },
  { icon: '📱', title: 'PDF-Export', desc: 'Professionelle Dokumente erstellen und per Mail, WhatsApp oder AirDrop teilen.' },
]

const stats = [
  { value: '< 2 Min', label: 'Angebot erstellen' },
  { value: '1 Tap', label: 'Zu Rechnung konvertieren' },
  { value: '100%', label: 'Kostenlos in der Beta' },
]

const plans = [
  {
    name: 'Beta',
    price: 'Kostenlos',
    sub: 'Während der Testphase',
    highlight: true,
    features: ['Unbegrenzte Angebote & Rechnungen', 'Bis zu 5 Teammitglieder', 'PDF-Export', 'Baustellen & Kundenverwaltung', 'Produktkatalog', 'Cloud Sync'],
    cta: 'Jetzt kostenlos starten',
    href: '/login',
  },
  {
    name: 'Pro',
    price: 'Demnächst',
    sub: 'Nach der Beta',
    highlight: false,
    features: ['Alles aus Beta', 'Unbegrenzte Teammitglieder', 'Erweiterte PDF-Vorlagen', 'DATEV-Export', 'Prioritäts-Support', 'Web-Dashboard'],
    cta: 'Benachrichtigen',
    href: 'mailto:lftecce@gmail.com?subject=BauPro Pro Benachrichtigung',
  },
]

export default async function HomePage() {
  const supabase = await createClient()
  const { data: _authData } = await supabase.auth.getUser(); const user = _authData?.user

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <Navbar isLoggedIn={!!user} />

      {/* Hero */}
      <section className="relative pt-36 pb-20 px-6 overflow-hidden grid-bg">
        {/* Glow */}
        <div className="absolute top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(200,255,0,0.07) 0%, transparent 70%)', filter: 'blur(40px)' }} />

        <div className="max-w-6xl mx-auto relative flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-8 animate-fade-up"
              style={{ background: 'rgba(200,255,0,0.08)', border: '1px solid rgba(200,255,0,0.2)', color: 'var(--accent)' }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
              Jetzt auf TestFlight verfügbar
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter leading-[0.95] mb-6 animate-fade-up delay-100">
              Handwerk.<br />
              <span className="gradient-text">Digital.</span>
            </h1>

            <p className="text-lg sm:text-xl mb-10 max-w-lg mx-auto lg:mx-0 animate-fade-up delay-200" style={{ color: 'var(--text2)' }}>
              Angebote, Rechnungen und Baustellen professionell verwalten – direkt vom iPhone. Kein Excel-Chaos mehr.
            </p>

            <div className="flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-4 mb-12 animate-fade-up delay-300">
              <Link href="/login"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold transition-all hover:scale-105 animate-glow-pulse"
                style={{ background: 'var(--accent)', color: '#000' }}>
                Kostenlos testen →
              </Link>
              <a href="#features"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-medium transition-colors"
                style={{ border: '1px solid var(--stroke)', color: 'var(--text2)' }}>
                Features entdecken ↓
              </a>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center lg:justify-start gap-8 animate-fade-up delay-400">
              {stats.map((s) => (
                <div key={s.label} className="text-center lg:text-left">
                  <p className="text-xl font-black" style={{ color: 'var(--accent)' }}>{s.value}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-shrink-0 animate-slide-right delay-300">
            <IPhoneMockup />
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 px-6 border-y" style={{ borderColor: 'var(--stroke)' }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-xs font-semibold uppercase tracking-widest mb-10" style={{ color: 'var(--text3)' }}>
            Was Handwerker sagen
          </p>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { text: '"Endlich keine Excel-Listen mehr. Angebot erstellen dauert jetzt 2 Minuten statt 20."', author: 'Elektriker, München' },
              { text: '"Die PDF-Funktion ist Gold wert. Direkt nach der Besichtigung das Angebot verschickt."', author: 'Malermeister, Hamburg' },
              { text: '"Team-Funktion ist super – mein Azubi kann jetzt auch Angebote anlegen."', author: 'Sanitärinstallateur, Berlin' },
            ].map((t, i) => (
              <div key={i} className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
                <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text2)' }}>{t.text}</p>
                <p className="text-xs font-semibold" style={{ color: 'var(--text3)' }}>— {t.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tighter mb-4">
              Alles was du brauchst.<br />
              <span className="gradient-text">Nichts was du nicht brauchst.</span>
            </h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: 'var(--text2)' }}>
              BauPro ist auf das Wesentliche reduziert – damit du dich aufs Handwerk konzentrieren kannst.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <div key={f.title} className={`rounded-2xl p-6 hover:scale-[1.02] transition-transform animate-fade-up`}
                style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', animationDelay: `${i * 0.08}s` }}>
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-base font-bold mb-2">{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6" style={{ background: 'var(--surface)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tighter mb-4">
              In <span className="gradient-text">3 Schritten</span> startklar.
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Account erstellen', desc: 'Registrieren, Firma anlegen – fertig. Dauert unter 2 Minuten.' },
              { step: '02', title: 'App laden', desc: 'BauPro via TestFlight auf dein iPhone laden und einloggen.' },
              { step: '03', title: 'Loslegen', desc: 'Erstes Angebot erstellen, Kunden anlegen, Baustellen verwalten.' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black mx-auto mb-4"
                  style={{ background: 'rgba(200,255,0,0.1)', color: 'var(--accent)', border: '1px solid rgba(200,255,0,0.2)' }}>
                  {s.step}
                </div>
                <h3 className="font-bold mb-2">{s.title}</h3>
                <p className="text-sm" style={{ color: 'var(--text2)' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tighter mb-4">
              Einfache <span className="gradient-text">Preise.</span>
            </h2>
            <p className="text-lg" style={{ color: 'var(--text2)' }}>
              Aktuell kostenlos in der Beta – alle Features, keine Einschränkungen.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {plans.map((plan) => (
              <div key={plan.name} className="rounded-3xl p-8 flex flex-col"
                style={{
                  background: 'var(--surface)',
                  border: `1px solid ${plan.highlight ? 'rgba(200,255,0,0.3)' : 'var(--stroke)'}`,
                  boxShadow: plan.highlight ? '0 0 60px rgba(200,255,0,0.06)' : 'none',
                }}>
                {plan.highlight && (
                  <div className="inline-flex self-start mb-4 px-2.5 py-1 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(200,255,0,0.12)', color: 'var(--accent)' }}>
                    ✦ Aktuell verfügbar
                  </div>
                )}
                <h3 className="text-xl font-black mb-1">{plan.name}</h3>
                <p className="text-3xl font-black mb-1" style={{ color: plan.highlight ? 'var(--accent)' : 'var(--text2)' }}>{plan.price}</p>
                <p className="text-sm mb-6" style={{ color: 'var(--text3)' }}>{plan.sub}</p>
                <ul className="flex flex-col gap-3 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm" style={{ color: 'var(--text2)' }}>
                      <span style={{ color: plan.highlight ? 'var(--accent)' : 'var(--text3)' }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <a href={plan.href}
                  className="text-center py-3.5 rounded-2xl text-sm font-bold transition-all hover:scale-[1.02]"
                  style={plan.highlight ? { background: 'var(--accent)', color: '#000' } : { border: '1px solid var(--stroke)', color: 'var(--text2)' }}>
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 px-6" style={{ background: 'var(--surface)' }}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tighter mb-4">
              Häufige <span className="gradient-text">Fragen.</span>
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* CTA / Contact */}
      <section id="kontakt" className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center rounded-3xl p-12 relative overflow-hidden"
          style={{ background: 'var(--surface)', border: '1px solid rgba(200,255,0,0.15)' }}>
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(200,255,0,0.06) 0%, transparent 70%)' }} />
          <h2 className="text-4xl font-black tracking-tighter mb-4 relative">
            Bereit für digitales<br /><span className="gradient-text">Handwerk?</span>
          </h2>
          <p className="mb-8 relative" style={{ color: 'var(--text2)' }}>
            Starte jetzt kostenlos – kein Abo, keine Kreditkarte nötig.<br />
            Fragen? Schreib uns einfach.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative">
            <Link href="/login"
              className="px-10 py-4 rounded-2xl text-base font-bold hover:scale-105 transition-transform"
              style={{ background: 'var(--accent)', color: '#000', boxShadow: '0 0 40px rgba(200,255,0,0.25)' }}>
              Kostenlos registrieren →
            </Link>
            <a href="mailto:lftecce@gmail.com"
              className="px-6 py-4 rounded-2xl text-sm font-medium transition-colors"
              style={{ border: '1px solid var(--stroke)', color: 'var(--text2)' }}>
              lftecce@gmail.com
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t" style={{ borderColor: 'var(--stroke)' }}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <span className="text-lg font-black">
            Bau<span style={{ color: 'var(--accent)' }}>Pro</span>
          </span>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm" style={{ color: 'var(--text3)' }}>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Preise</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            <a href="mailto:lftecce@gmail.com" className="hover:text-white transition-colors">Kontakt</a>
            <Link href="/impressum" className="hover:text-white transition-colors">Impressum</Link>
          </div>
          <p className="text-sm" style={{ color: 'var(--text3)' }}>© {new Date().getFullYear()} BauPro</p>
        </div>
      </footer>
    </div>
  )
}
