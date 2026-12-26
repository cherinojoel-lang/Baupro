export default function IPhoneMockup() {
  return (
    <div className="relative mx-auto" style={{ width: 280 }}>
      {/* iPhone shell */}
      <div className="relative rounded-[44px] p-[3px]" style={{ background: 'linear-gradient(145deg, #3a3a3a, #1a1a1a)', boxShadow: '0 0 0 1px #000, 0 40px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)' }}>
        <div className="rounded-[42px] overflow-hidden" style={{ background: 'var(--background)', height: 560 }}>
          {/* Status bar */}
          <div className="flex items-center justify-between px-6 pt-4 pb-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text)' }}>9:41</span>
            <div className="flex gap-1 items-center">
              <div className="w-4 h-2 rounded-sm border" style={{ borderColor: 'var(--text)' }}>
                <div className="h-full w-3/4 rounded-sm" style={{ background: 'var(--text)' }} />
              </div>
            </div>
          </div>

          {/* Dynamic Island */}
          <div className="mx-auto w-24 h-7 rounded-full mb-2" style={{ background: '#000' }} />

          {/* App content */}
          <div className="px-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs" style={{ color: 'var(--text3)' }}>Guten Morgen</p>
                <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>Muster Bau GmbH</p>
              </div>
              <p className="text-xs" style={{ color: 'var(--text3)' }}>13. Jun</p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: 'Offene Angebote', value: '€ 18.400', color: '#C8FF00' },
                { label: 'Rechnungen', value: '€ 6.200', color: '#3b9eff' },
                { label: 'Baustellen', value: '4', color: '#30d158' },
                { label: 'Überfällig', value: '€ 1.800', color: '#ff453a' },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl p-2.5" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
                  <p className="text-sm font-bold" style={{ color: kpi.color }}>{kpi.value}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text3)', fontSize: 9 }}>{kpi.label}</p>
                </div>
              ))}
            </div>

            {/* Recent quotes */}
            <div className="rounded-2xl p-2.5" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)' }}>
              <p className="text-xs mb-2 font-semibold" style={{ color: 'var(--text3)', fontSize: 9 }}>LETZTE ANGEBOTE</p>
              {[
                { nr: 'AN-2026-042', amount: '€ 8.400', status: 'Gesendet', color: '#3b9eff' },
                { nr: 'AN-2026-041', amount: '€ 4.200', status: 'Angenommen', color: '#30d158' },
                { nr: 'AN-2026-040', amount: '€ 2.100', status: 'Entwurf', color: '#606060' },
              ].map((row) => (
                <div key={row.nr} className="flex items-center justify-between py-1">
                  <p className="text-xs font-semibold" style={{ color: 'var(--text)', fontSize: 10 }}>{row.nr}</p>
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-mono" style={{ color: 'var(--text)', fontSize: 10 }}>{row.amount}</p>
                    <span className="px-1.5 py-0.5 rounded-md text-xs" style={{ background: row.color + '22', color: row.color, fontSize: 8 }}>{row.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Side buttons */}
      <div className="absolute -left-1 top-24 w-1 h-8 rounded-l-full" style={{ background: '#2a2a2a' }} />
      <div className="absolute -left-1 top-36 w-1 h-12 rounded-l-full" style={{ background: '#2a2a2a' }} />
      <div className="absolute -left-1 top-52 w-1 h-12 rounded-l-full" style={{ background: '#2a2a2a' }} />
      <div className="absolute -right-1 top-32 w-1 h-16 rounded-r-full" style={{ background: '#2a2a2a' }} />
    </div>
  )
}
