# Test- & Verifikationsplan – Rechnungs- & EÜR-Finanzbuch

| ID | Prüfbereich | Vorgehen | Erwartetes Ergebnis | Status |
|---|---|---|---|---|
| T1 | Rechnung & USt-Automatik | Neue Rechnung mit 19 %- und 7 %-Positionen anlegen; Kleinunternehmer umschalten | Netto, USt und Brutto berechnen sich korrekt; bei § 19 UStG entfällt USt mit Hinweistext | Manueller Prüffall |
| T2 | DIN-Druckvorschau | „Druckvorschau & PDF“ und „Drucken ohne XML“ wählen | Saubere DIN-A4-Rechnung mit Absender, Empfänger, Positionen und Bankdaten | Manueller Prüffall |
| T3 | EÜR & Beleg-Anhang | Bezahlte Rechnung in EÜR übernehmen; Ausgabe mit Belegbild anlegen | Gewinn, USt-Zahllast und Monats-SVG aktualisieren sich; Beleg bleibt nach Reload abrufbar | Manueller Prüffall |
| T4 | Steuerberater-CSV & Merge | Buchungsjournal als CSV exportieren; JSON-Backup & Merge ausführen | Korrekte deutsche Formatierung (`;`, Dezimalkomma); Merge erhält bestehende Einträge | Manueller Prüffall |
| T5 | Syntax & Zero-CDN | Script-Syntax prüfen; HTML auf externe CDN-Links prüfen | 0 Syntaxfehler, 0 externe Ressourcen | Manueller Prüffall |

## Zahlungseingänge und gemischte Steuersätze abbilden

Angebote lassen sich einmal in eine Rechnung übernehmen. Teilzahlungen werden zum Zahlungstag anteilig nach Steuersatz verteilt. Steuerbefreiung nach § 19 UStG und 0 % bleiben getrennt. Storno markiert unbezahlte Belege intern. Für Angebote, Entwürfe und Stornos steht nur der normale Druck zur Verfügung.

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

## ZUGFeRD-Dateien prüfen

Der Test verwendet nur erfundene Rechnungen in eigenen Browserprofilen. Er öffnet eine unveränderte Kopie der HTML-Datei über `file:`. Für jede der beiden Browser-Engines entstehen 19 tatsächliche Downloads. Die JavaScript-Prüfung liest die Anhänge zusätzlich zur Kontrolle der sichtbaren Aktionen aus. Das Python-Programm prüft dieselben Dateien unabhängig vom Anwendungscode.

| Fall | Kontrollpunkt |
|---|---|
| Offene und bezahlte Rechnung | Fälligkeit, Steuer, Brutto und Restbetrag bis 0,00 € |
| Entwurf, Angebot, Storno | Kein versehentliches Ausstellen, keine Rechnungs-XML im normalen Druckweg |
| Neu ausstellen | Verbindliche Aktion, Eingabeprüfung vor Abschluss, optionale Käuferreferenz und Lieferantennummer |
| Mischrechnung | Zwei Positionen zu 0,03 € mit 19 %, eine mit 7 % und eine mit 0 %. Gruppierte Umsatzsteuer 2,88 €, brutto 152,93 € |
| Teilzahlung und Ausgleich | Nach 20,35 € Zahlung bleiben 132,58 € offen. Nach Ausgleich passt auch die EÜR. |
| § 19, reguläre 0 % | Getrennte Kategorien E und Z, nur E mit Begründung. Verkäufer mit Steuernummer, ohne IBAN und ohne USt-IdNr. |
| 21 Einheiten | Zuordnung zu den maschinenlesbaren Codes einschließlich HUR, DAY, LS und H87 |
| Lange Texte und Tabellen | 72 Positionen auf mehreren Seiten, lange Wörter, Umlaute und XML-Sonderzeichen |
| Wiederöffnung | Identischer XML-Inhalt nach Reload und nach Änderung des Absenderprofils |
| Altbestand und Fehler | Keine Ausgabe bei Rundungsabweichung, fehlerhafter IBAN, unvollständiger Anschrift, fehlender Steuerkennung oder widersprüchlichem Zahlungsstatus |
| Zwei Tabs | Bereits geöffnete Vorschau sperrt den Download, wenn der andere Tab storniert |
| Touch und Tastatur | Auslösen mit Enter, Antippen bei 320, 390 und 820 Pixeln, Wechsel zwischen Lese- und Seitenansicht, Rückmeldung bei fehlendem Leistungsdatum |

### Lokal wiederholen

Für die Browserläufe werden Node.js und Playwright mit Chromium und WebKit benötigt. `CHROMIUM_PATH` kann auf eine lokale Chrome-Anwendung zeigen. Für die unabhängige Prüfung werden zusätzlich Python 3.12, Poppler mit `pdfdetach` und `pdftotext`, Java 21 und [Mustang-CLI 2.27.0](https://repo.maven.apache.org/maven2/org/mustangproject/Mustang-CLI/2.27.0/) benötigt. Die Prüfschritte laufen lokal. Die folgenden Installationsbefehle holen Werkzeuge und Prüfdaten vorab.

```sh
qa=$(mktemp -d)
npm install --prefix "$qa" playwright@1.66.1
export NODE_PATH="$qa/node_modules"
"$qa/node_modules/.bin/playwright" install chromium webkit
python3.12 -m venv "$qa/venv"
"$qa/venv/bin/python" -m pip install factur-x==7.10 saxonche==13.1.1 pypdf==7.4.2 lxml==6.2.1
export MUSTANG_JAR="$qa/Mustang-CLI-2.27.0.jar"
curl -fLS https://repo.maven.apache.org/maven2/org/mustangproject/Mustang-CLI/2.27.0/Mustang-CLI-2.27.0.jar -o "$MUSTANG_JAR"
node tests/verify.cjs
ZUGFERD_OUTPUT="$qa/downloads" node tests/zugferd.cjs
"$qa/venv/bin/python" tests/validate-zugferd.py "$qa/downloads"
```

Der Validator gleicht die XML-Datei aus dem PDF-Dateibaum und der Dateizuordnung mit der Extraktion durch Poppler ab. Er prüft XMP, sichtbare Rechnungsfelder, Positionen, Steuergruppen und Beträge. Für [ZUGFeRD 2.5.2](https://www.ferd-net.de/publikationen-produkte/publikationen/detailseite/zugferd-252-deutsch) und [2.6](https://www.ferd-net.de/publikationen-produkte/publikationen/detailseite/zugferd-26-deutsch) laufen jeweils XSD und Schematron. Zusätzlich läuft die CEN-Prüfung für EN 16931. Die Stylesheets werden mit SaxonC direkt ausgeführt. Eine übersprungene Regelprüfung ist ein Fehler. Mustang prüft anschließend das gesamte PDF mit veraPDF und kontrolliert den XML-Anhang.

### Prüfergebnis vom 20. Dezember 2026

Chrome 159 und Playwright-WebKit 27.2 bestanden beide Testprogramme. Alle 38 Downloads bestanden die genannten Prüfungen einschließlich PDF/A-3b. Die [Musterrechnung](Musterrechnung-ZUGFeRD.pdf) ist ein solcher Download. Der zusätzliche Vergleich von Mustang mit XRechnung liefert Hinweise zu diesem anderen Profil. XRechnung und Peppol-Versand gehören nicht zum Funktionsumfang. Die Ergebnisse beziehen sich auf die Testbelege, simulierte Touch-Eingaben und die genannten Programmversionen. Sie ersetzen weder eine Prüfung der individuellen Rechnungsdaten noch einen Empfangstest im System eines Geschäftspartners.

## Wiederherstellung prüfen

Mit Node.js, Playwright und Chromium in einem frischen, isolierten Browserprofil ausführen. `CHROMIUM_PATH` kann auf eine lokale Chrome-Anwendung zeigen. Der Test lädt die echte HTML-Datei über einen abgefangenen Testursprung, betätigt die Bedienelemente, beendet den Renderer über `Page.crash` und öffnet die App in demselben Profil erneut.

```sh
node tests/session-crash.cjs
node tests/session-crash.cjs --webkit
node tests/session-crash.cjs --fallback
node tests/session-crash.cjs --conflict
node tests/session-crash.cjs --conflict --webkit
```

Geprüft wird die Wiederherstellung für die neu angelegte Kundendatei. In WebKit wird der Tab geschlossen. Mit der Option `--pages` wird die veröffentlichte Seite abgerufen und mit der lokalen Datei verglichen. `--fallback` simuliert vollen Zwischenspeicher und kontrolliert den Warnhinweis sowie die normale Speicherung. Anschließend wird die Web-Locks-API im Test deaktiviert. Die Prüfung kontrolliert die Wartefrist und versetzt die Zeit ausschließlich für den Wiederanlauf um 31 Sekunden. Im Konflikttest ist der schnelle Nachrichtenaustausch über BroadcastChannel testweise abgeschaltet. Tab A bricht während der Speicherung ab. Tab B speichert einen abweichenden Stand. Beim nächsten Start prüft der Test die aktive Fassung, den separaten JSON-Download der anderen Fassung, Abbruch und Bestätigung beim Verwerfen der Zwischenkopie. Ein zweiter Lauf hält die Datenbank bis zum Absturz in einem neutralen Tab besetzt. So prüft er auch das Zeitfenster vor Abschluss der normalen Speicherung.

## Quellen und Lizenztexte prüfen

Die beiden folgenden Läufe öffnen die Offline-Ansicht mit Touch beziehungsweise Tastatur, vergleichen die aufgeklappten Texte mit den Projektdateien und prüfen Escape, Fokusrückkehr und Linkziel. Das externe Ziel wird lokal abgefangen. Mit `--pages` als letztem Argument prüft der Test die öffentliche Seite und vergleicht die HTML-Datei byteweise.

```sh
node tests/licenses.cjs chromium
node tests/licenses.cjs webkit
```
