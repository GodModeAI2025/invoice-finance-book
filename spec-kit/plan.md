# Umsetzungsplan (Plan) – Rechnungs- & EÜR-Finanzbuch

1. **House Design System & DIN-Print-CSS:** Topbar, 3 Ansichten, Status-Badges, native `<dialog>`-Modals und druckoptimierte A4-Rechnungsansicht.
2. **Persistenz & Beispieldaten:** `IndexedDB` (inkl. Beleg-Anhänge) + `localStorage`-Fallback, realistische deutsche Beispiel-Rechnungen, Kunden und EÜR-Buchungen.
3. **Faktura-Engine:** Dynamische Positionszeilen, USt-Aufschlüsselung (19 % / 7 % / 0 %), § 19 UStG-Umschalter, Nummernkreis-Generator und Ein-Klick-EÜR-Übernahme.
4. **EÜR- & Visualisierungs-Engine:** Berechnung von Einnahmen, Ausgaben, Gewinn, USt-Zahllast, monatliches SVG-Balkendiagramm und Beleg-Upload/-Vorschau.
5. **Export & Sync:** Steuerberater-CSV, JSON-Vollbackup, JSON-Merge und `BroadcastChannel`-Multi-Tab-Sync.
