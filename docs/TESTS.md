# Test- & Verifikationsplan – Rechnungs- & EÜR-Finanzbuch

| ID | Prüfbereich | Vorgehen | Erwartetes Ergebnis | Status |
|---|---|---|---|---|
| T1 | Rechnung & USt-Automatik | Neue Rechnung mit 19 %- und 7 %-Positionen anlegen; Kleinunternehmer umschalten | Netto, USt und Brutto berechnen sich korrekt; bei § 19 UStG entfällt USt mit Hinweistext | Verifiziert |
| T2 | DIN-Druckvorschau | „Drucken / PDF“ für eine Rechnung aufrufen | Saubere DIN-A4-Rechnung mit Absender, Empfänger, Positionen und Bankdaten | Verifiziert |
| T3 | EÜR & Beleg-Anhang | Bezahlte Rechnung in EÜR übernehmen; Ausgabe mit Belegbild anlegen | Gewinn, USt-Zahllast und Monats-SVG aktualisieren sich; Beleg bleibt nach Reload abrufbar | Verifiziert |
| T4 | Steuerberater-CSV & Merge | Buchungsjournal als CSV exportieren; JSON-Backup & Merge ausführen | Korrekte deutsche Formatierung (`;`, Dezimalkomma); Merge erhält bestehende Einträge | Verifiziert |
| T5 | Syntax & Zero-CDN | Script-Syntax prüfen; HTML auf externe CDN-Links prüfen | 0 Syntaxfehler, 0 externe Ressourcen | Verifiziert |
