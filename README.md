# FinanzBuch Lokal

Angebote lassen sich einmal in eine Rechnung übernehmen. Teilzahlungen werden zum Zahlungstag anteilig nach Steuersatz verteilt. Steuerbefreiung nach § 19 UStG und 0 % bleiben getrennt. Storno markiert unbezahlte Belege intern. Keine Korrekturrechnung, E-Rechnung, verbindliche Steuerberechnung, DATEV- oder GoBD-Zusage.

## Bedienung

Für eine reguläre Rechnung das Leistungsdatum vor Abschluss oder Zahlung eintragen. Nach Auswahl von Datum und Betrag wird der Zahlungseingang im Journal erfasst. Eine irrtümliche Zahlung über die zugehörige Aktion mit Datum und Grund gegenbuchen. Zur Korrektur des Betrags anschließend die richtige Zahlung buchen. Der Ursprungsbeleg bleibt erhalten. Für neue Buchungen gilt spätestens der heutige Kalendertag. Später datierte Altposten bleiben bis zum Buchungstag im Journal als zurückgestellt gekennzeichnet und im JSON erhalten. Die Steuerberater-CSV berücksichtigt nur bereits wirksame Vorgänge. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Ein abgebrochener Rechnungsentwurf lässt das Angebot und die nächste Nummer unverändert. Die Aktionen nennen den zugehörigen Beleg.

Der Kundenstamm verwendet für Dialog und Abgleich dieselben sechs Felder einschließlich der USt-IdNr. Bei abweichenden Änderungen derselben Angabe stehen die gespeicherte und die eigene Fassung zur Auswahl. Die Prüfung umfasst Reload und JSON-Downloads. Es findet keine externe Prüfung von Kennnummern statt.

Neue Buchungen verwenden den aktuellen lokalen Kalendertag. Die Vorgabe für das Zahlungsziel liegt 14 Kalendertage später.

Achsen und Legende richten sich nach dem Farbschema. Unter dem Diagramm lassen sich Einnahmen und Ausgaben pro Monat als Liste öffnen.

## Lokal öffnen

Die Datei `index.html` herunterladen und direkt in einem aktuellen Browser öffnen. Für den Start wird kein Server benötigt. Die Browserdaten hängen vom Profil und vom Speicherort ab. Dateistart und Website können getrennte Bestände haben. Vor einem Browserwechsel wichtige Daten separat sichern.

Der Druck ist DIN-orientiert. Fachliche Einordnung siehe [§ 14 UStG](https://www.gesetze-im-internet.de/ustg_1980/__14.html), [§ 34a UStDV](https://www.gesetze-im-internet.de/ustdv_1980/__34a.html) und [§ 11 EStG](https://www.gesetze-im-internet.de/estg/__11.html). Die Anwendung ersetzt keine Steuerberatung.

WebMCP wird abhängig von der Browserunterstützung registriert. Die Offline-Funktionen arbeiten auch ohne diese Schnittstelle.

## Prüfung und Lizenz

Siehe [lokale Tests](docs/TESTS.md) und [Lizenz](LICENSE).
