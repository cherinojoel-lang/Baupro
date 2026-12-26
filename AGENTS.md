<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# BauPro

Webanwendung für Handwerksbetriebe: Angebote, Rechnungen, Kunden, Baustellen, Katalog und Team (Next.js 16 App Router, React 19, Supabase).

Stand: letzte Änderung am Hauptzweig 2026-07-18. Der Code stammt aus `Baupro-web-main.zip` und wurde am 2026-12-26 in die Repo-Wurzel entpackt. Die ZIP bleibt nur als Original liegen, gearbeitet wird im entpackten Code. Das Repo ist öffentlich.

## Befehle

```bash
npm ci
npx tsc --noEmit                      # Typprüfung
npx eslint components/Sidebar.tsx     # einzelne Datei prüfen

# Build und Dev-Server ohne echtes Supabase-Projekt, mit Platzhaltern:
export NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=platzhalter SUPABASE_SERVICE_ROLE_KEY=platzhalter
npm run build
npm run dev                           # http://localhost:3000; /dashboard leitet ohne Anmeldung um
```

Tests gibt es nicht. Schlägt derzeit fehl:
- `npm run lint`: 62 Fehler, 17 Warnungen, meist `no-explicit-any`, dazu `react-hooks/purity`. Der Build prüft das nicht.
- `npm run build` ohne die drei Variablen: Abbruch bei `/login`, `Your project's URL and API key are required`.

## Architektur

- Je Bereich lädt `app/dashboard/<bereich>/page.tsx` die Daten auf dem Server und reicht sie an `components/<Bereich>Client.tsx`. Änderungen laufen über Server Actions in `actions.ts` daneben, danach `revalidatePath`.
- Zwei Supabase-Zugänge: `lib/supabase/server.ts` arbeitet mit den Rechten des Nutzers, die Trennung der Betriebe hängt dort allein an den RLS-Regeln. `getAdmin()` nutzt den Service-Role-Schlüssel, umgeht RLS und ist in `dashboard/layout.tsx`, `team`, `profil` und `onboarding` jeweils eigens definiert.
- Tabellenschema, RLS-Regeln und der Bucket `site-photos` liegen nicht im Repo. Annahmen darüber nicht als Tatsache behandeln.
- Kein `proxy.ts`/`middleware.ts`: Den Login prüfen nur `dashboard/layout.tsx` und jede Action oder Route selbst.
- `/api/pdf` liefert HTML, das der Browser druckt. `@react-pdf/renderer` ist installiert, aber ungenutzt.
- Zwei Nummernkreise für Rechnungen: `R-0001` fortlaufend in `rechnungen/page.tsx`, Präfix + Jahr + `invoice_counter` in `convertToInvoice`.

## Konventionen

- `status_raw` und `type_raw` speichern deutsche Klartextwerte (`Entwurf`, `Gesendet`, `Bezahlt`, `Firma`). Auswertungen vergleichen direkt mit diesen Texten, Umbenennen bricht sie.
- Steuersatz als Anteil (`0.19`), Rabatt in Prozent (`10`).
- Farben über die CSS-Variablen in `app/globals.css`.

## Grenzen

- Abfragen über `getAdmin()` immer zusätzlich auf die `company_id` des angemeldeten Nutzers einschränken, eine übergebene ID allein genügt nicht.
- Nutzereingaben vor dem Einsetzen in das HTML von `app/api/pdf/route.ts` maskieren.
- `SUPABASE_SERVICE_ROLE_KEY` nie in Client-Komponenten oder mit `NEXT_PUBLIC_`-Präfix; keine `.env` und keine echten Kundendaten in dieses öffentliche Repo.
- Nur mit Freigabe: Zugriff auf das echte Supabase-Projekt, Änderungen an Schema, RLS oder Bucket, Rechnungsnummern, Steuerberechnung und Impressum.
