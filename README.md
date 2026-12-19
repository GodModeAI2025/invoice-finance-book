# Rechnungs-, Angebots- & EÜR-Finanzbuch (invoice-finance-book)

Eine vollständig lokal im Browser lauffähige deutsche Buchhaltungs- und Faktura-Anwendung für Selbstständige, Berater und kleine Unternehmen: Rechnungen & Angebote im DIN-Drucklayout, USt-Automatik (19 % / 7 % / 0 % sowie § 19 UStG Kleinunternehmerregelung), Einnahmen-Überschuss-Rechnung (EÜR) mit Belegablage in IndexedDB, Kundenstamm und Steuerberater-CSV-Export.

## In einer Minute ausprobieren

1. Öffnen Sie `index.html` direkt per Doppelklick im Browser.
2. Erstellen oder prüfen Sie in **Rechnungen & Angebote** eine Rechnung mit Positionen, Steuersätzen und automatischer Nummernvergabe und klicken Sie auf **Druckvorschau / PDF** für ein druckfertiges DIN-Layout.
3. Übernehmen Sie bezahlte Rechnungen per Klick in die **EÜR**, erfassen Sie Ausgaben inkl. lokalem Beleg-Anhang und exportieren Sie das Buchungsjournal als **Steuerberater-CSV** oder JSON-Backup.

## Funktionsumfang

- **Rechnungen & Angebote:** Automatische Nummernkreise (`RE-2026-001`, `AN-2026-001`), beliebige Positionen mit Menge/Einheit/Einzelpreis, Steuersätze 19 % / 7 % / 0 %, **Kleinunternehmer-Toggle (§ 19 UStG)**, Statusverwaltung und Ein-Klick-Übernahme bezahlter Rechnungen in die EÜR.
- **DIN-Drucklayout (`@media print`):** Saubere Briefkopf-, Adressfenster-, Positions-, Summen- und Bankverbindungs-Ansicht für direkten PDF-Export aus dem Browser.
- **Einnahmen-Überschuss-Rechnung (EÜR):** Buchungsjournal für Einnahmen und Ausgaben nach Kategorien, automatische USt-/Vorsteuer-Zahllast-Berechnung, **lokale Belegablage in IndexedDB** (Bild/PDF) und monatliches SVG-Balkendiagramm (Einnahmen vs. Ausgaben).
- **Kundenstamm:** Zentrale Verwaltung von Kundenstammdaten (Anschrift, E-Mail, USt-IdNr.) mit direkter Übernahme in Rechnungen.
- **Export & Multi-Tab-Sync:** Steuerberater-CSV (Semikolon-getrennt mit Brutto/Soll-Haben/Kategorie/Belegdatum), JSON-Backup, JSON-Merge und `BroadcastChannel`-Synchronisation.

## Abgedeckte Top-100-Business-Kategorien

- **Finanzen & Buchhaltung (#47, #48, #49, #50, #53):** Fakturierung, Angebotswesen, EÜR-Finanzbuch, Ausgaben-/Spesen-Erfassung mit Belegablage, Cashflow-Diagramm und Steuerberater-CSV-Export.

## Rechtlicher Hinweis & Lizenz

- Diese Anwendung ersetzt keine individuelle steuerliche Beratung und erhebt keinen Anspruch auf GoBD-Zertifizierung. Für revisionssichere Archivierung nutzen Sie den Export für Ihre Steuerberatung.
- **100 % Local-First:** Alle Finanzdaten bleiben in `IndexedDB` (mit `localStorage`-Fallback) im Browser.
- **Lizenz:** MIT-Lizenz (siehe `LICENSE`).
