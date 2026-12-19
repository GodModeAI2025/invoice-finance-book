# Technische Architektur – Rechnungs- & EÜR-Finanzbuch

- **Persistenz:** `IndexedDB` (`invoice-finance-book-db`) speichert den gesamten Finanzbestand inkl. eingebetteter Belegdateien (Data-URLs bis mehrere MB problemlos in IndexedDB), mit `localStorage`-Fallback für reine Strukturdaten.
- **Steuer- & Summenlogik:** Deterministische Rundung auf Cent-Ebene (`Math.round(v * 100) / 100`), getrennte Ausweisung der USt-Sätze (19 %, 7 %, 0 %) sowie automatische Nullstellung und Hinweistext bei aktivierter Kleinunternehmerregelung (§ 19 UStG).
- **Druck-Rendering:** Dedizierter `#printSheet`-Container, der im `@media print`-Kontext exklusiv im DIN-A4-Format ausgegeben wird.
- **Export:** UTF-8-BOM-CSV im deutschen Buchungsstapel-Format (Semikolon-getrennt, Komma als Dezimaltrennzeichen) sowie versioniertes JSON inkl. UUID-Merge.
