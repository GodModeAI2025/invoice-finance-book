# Produkt-Spezifikation (Spec) – Rechnungs- & EÜR-Finanzbuch

## 1. Ansichten
1. **Rechnungen & Angebote (`invoices`):** Übersicht, Anlage/Bearbeitung von Positionen, automatische Nummernvergabe, Kleinunternehmer-Regelung, Statuswechsel, Übernahme in EÜR, DIN-Druckvorschau.
2. **EÜR & Finanzen (`euer`):** KPI-Übersicht (Einnahmen, Ausgaben, Gewinn, USt-Zahllast), monatliches SVG-Diagramm, Buchungsliste mit Beleg-Anhang (IndexedDB), Kategorienfilter.
3. **Kundenstamm (`clients`):** Kundenliste, Anlage/Bearbeitung/Löschung.
4. **Firmendaten & Export:** Absenderprofil (Name, Adresse, Steuernummer, IBAN, Kleinunternehmer), Steuerberater-CSV, JSON-Backup & Merge.

## 2. Datenmodell (schemaVersion: 1)
Enthält `profile`, `clients[]`, `invoices[]` (inkl. `items[]`) und `ledger[]` (inkl. optionalem `receipt`-Objekt `{ name, type, dataUrl }`).
