# Test- & Verifikationsplan – Rechnungs- & EÜR-Finanzbuch

| ID | Prüfbereich | Vorgehen | Erwartetes Ergebnis | Status |
|---|---|---|---|---|
| T1 | Rechnung & USt-Automatik | Neue Rechnung mit 19 %- und 7 %-Positionen anlegen; Kleinunternehmer umschalten | Netto, USt und Brutto berechnen sich korrekt; bei § 19 UStG entfällt USt mit Hinweistext | Manueller Prüffall |
| T2 | DIN-Druckvorschau | „Drucken / PDF“ für eine Rechnung aufrufen | Saubere DIN-A4-Rechnung mit Absender, Empfänger, Positionen und Bankdaten | Manueller Prüffall |
| T3 | EÜR & Beleg-Anhang | Bezahlte Rechnung in EÜR übernehmen; Ausgabe mit Belegbild anlegen | Gewinn, USt-Zahllast und Monats-SVG aktualisieren sich; Beleg bleibt nach Reload abrufbar | Manueller Prüffall |
| T4 | Steuerberater-CSV & Merge | Buchungsjournal als CSV exportieren; JSON-Backup & Merge ausführen | Korrekte deutsche Formatierung (`;`, Dezimalkomma); Merge erhält bestehende Einträge | Manueller Prüffall |
| T5 | Syntax & Zero-CDN | Script-Syntax prüfen; HTML auf externe CDN-Links prüfen | 0 Syntaxfehler, 0 externe Ressourcen | Manueller Prüffall |

## Zahlungseingänge und gemischte Steuersätze abbilden

Angebote lassen sich einmal in eine Rechnung übernehmen. Teilzahlungen werden zum Zahlungstag anteilig nach Steuersatz verteilt. Steuerbefreiung nach § 19 UStG und 0 % bleiben getrennt. Storno markiert unbezahlte Belege intern. Keine Korrekturrechnung, E-Rechnung, verbindliche Steuerberechnung, DATEV- oder GoBD-Zusage.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Belege und Zahlungen beim Import zusammen prüfen

Die Sicherung wird vor der Übernahme auf doppelte Belegnummern und verknüpfte Zahlungen geprüft. Die EÜR-Ausgabe kennzeichnet § 19 getrennt von 0 %. Der Export verwendet das Zahlungsdatum und schützt die Spaltengrenzen.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Tabellen und Rechnungspositionen für kleine Bildschirme verbessern

Die WebMCP-Registrierung beschreibt Eingabe und Ausgabe. Testdoubles prüfen beide API-Profile, Vorrang bei gleichzeitiger Verfügbarkeit und Betrieb ohne Schnittstelle. Tabellen lassen sich lokal horizontal bewegen und bekommen ausreichend breite Zellen.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Abschluss prüfen und Zahlung mit Referenz gegenbuchen

Für eine reguläre Rechnung das Leistungsdatum vor Abschluss oder Zahlung eintragen. Nach Auswahl von Datum und Betrag wird der Zahlungseingang im Journal erfasst. Eine irrtümliche Zahlung über die zugehörige Aktion mit Datum und Grund gegenbuchen. Zur Korrektur des Betrags anschließend die richtige Zahlung buchen. Der Ursprungsbeleg bleibt erhalten. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Zahlungen und Gegenbuchungen bis zum lokalen Kalendertag abgrenzen

Für eine reguläre Rechnung das Leistungsdatum vor Abschluss oder Zahlung eintragen. Nach Auswahl von Datum und Betrag wird der Zahlungseingang im Journal erfasst. Eine irrtümliche Zahlung über die zugehörige Aktion mit Datum und Grund gegenbuchen. Zur Korrektur des Betrags anschließend die richtige Zahlung buchen. Der Ursprungsbeleg bleibt erhalten. Für neue Buchungen gilt spätestens der heutige Kalendertag. Später datierte Altposten bleiben bis zum Buchungstag im Journal als zurückgestellt gekennzeichnet und im JSON erhalten. Die Steuerberater-CSV berücksichtigt nur bereits wirksame Vorgänge. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Umwandlung erst beim Speichern abschließen

Ein abgebrochener Rechnungsentwurf lässt das Angebot und die nächste Nummer unverändert. Die Aktionen nennen den zugehörigen Beleg.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Alle Kundenfelder bei parallelem Speichern erhalten

Der Kundenstamm verwendet für Dialog und Abgleich dieselben sechs Felder einschließlich der USt-IdNr. Bei abweichenden Änderungen derselben Angabe stehen die gespeicherte und die eigene Fassung zur Auswahl. Die Prüfung umfasst Reload und JSON-Downloads. Es findet keine externe Prüfung von Kennnummern statt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Lokales Buchungsdatum und Zahlungsziel vorbelegen

Neue Buchungen verwenden den aktuellen lokalen Kalendertag. Die Vorgabe für das Zahlungsziel liegt 14 Kalendertage später.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Monatswerte in der EÜR besser lesbar darstellen

Achsen und Legende richten sich nach dem Farbschema. Unter dem Diagramm lassen sich Einnahmen und Ausgaben pro Monat als Liste öffnen.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Monatsliste unabhängig vom Diagramm anzeigen

Nur die Monatsgrafik lässt sich horizontal verschieben. Mit den Pfeiltasten gelangt man zum nächsten Monat. Die Prüfung umfasst Anfang, Ende, Summen, Tastatur und Touch in beiden Farbschemata.

## Neue Kunden im zweiten lokalen Dateitab anzeigen

Die Prüfung öffnet zwei Kundenlisten und legt einen neuen Kunden an. Die zweite Ansicht und die dort heruntergeladene Sicherung enthalten dieselbe Zuordnung. Beide Browser öffnen die App direkt als Datei und an einem vollständig lokal abgefangenen gemeinsamen HTTPS-Ursprung.

### Kennzahlen

Die Kennzahl für offene Angebote wird mit null, einem sowie mehreren Angeboten geprüft. Stornierte und in Rechnungen übernommene Angebote dürfen weder die Anzahl noch die Summe erhöhen.
