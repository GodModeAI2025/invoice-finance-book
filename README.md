# FinanzBuch Lokal

Angebote lassen sich einmal in eine Rechnung übernehmen. Teilzahlungen werden zum Zahlungstag anteilig nach Steuersatz verteilt. Steuerbefreiung nach § 19 UStG und 0 % bleiben getrennt. Storno markiert unbezahlte Belege intern. Die App gibt keine Zusage zur Steuerberechnung, DATEV-Kompatibilität oder GoBD-Konformität.

## ZUGFeRD-PDF erstellen

1. Prüfe unter **Firmendaten / § 19** Name, Anschrift, Steuernummer oder USt-IdNr. und gegebenenfalls die IBAN. Gib bei Firma und Kunde die fünfstellige PLZ mit dem Ort an.
2. Öffne **Neue Rechnung**. Wähle **Ausgestellt**, ergänze das Liefer- oder Leistungsdatum und die Positionen. Trage bei Bedarf die Käuferreferenz und die Lieferantennummer beim Kunden ein.
3. Mit **Ausstellen und zur Vorschau** schreibst du die Rechnung fest. Prüfe die Angaben. **ZUGFeRD-PDF laden** speichert eine A4-Datei mit sichtbarer Rechnung und eingebetteter `factur-x.xml`. Es erfolgt kein Versand.

Bei vorhandenen Rechnungen führt **Druckvorschau & PDF** zum Download. Einen Entwurf kannst du dort über **Entwurf prüfen …** vervollständigen. Auf kleinen Bildschirmen zeigt **PDF-Ansicht** die Seitenaufteilung. **Drucken ohne XML** öffnet den normalen Druckdialog. Ein dort gespeichertes PDF enthält keine E-Rechnung. Gib für ZUGFeRD die heruntergeladene Originaldatei weiter.

[Beispiel mit fiktiven Daten herunterladen](docs/Musterrechnung-ZUGFeRD.pdf) · [Prüfung und Grenzen](docs/TESTS.md#zugferd-dateien-prüfen)

### Welche Rechnungen unterstützt der Export?

- Inländische Rechnungen mit deutschen Anschriften und EUR im Profil **EN 16931**. Die Anwendung erzeugt PDF/A-3b und UN/CEFACT CII, Rechnungstyp 380. Die Erzeugung funktioniert auch direkt aus der lokalen HTML-Datei.
- 19 %, 7 %, 0 % und Steuerbefreiung nach § 19 UStG. Der Nullsteuersatz und die Befreiung haben unterschiedliche Steuerkategorien. Bis zu 1.000 Positionen, Centpreise und Mengen mit bis zu sechs Nachkommastellen sind möglich. Die Einheit lässt sich aus Vorschlägen wählen.
- Gespeicherte Teilzahlungen und Gegenbuchungen bestimmen den offenen Betrag. Frühere Rechnungen behalten ihre Beträge und Adressen. Wenn die alte Rundung je Position von der heutigen Rundung je Steuersatz abweicht, bleibt die Originalrechnung druckbar. Der Export erklärt, warum sich daraus keine identische strukturierte Fassung erzeugen lässt.
- Die Steuernummer dient zusätzlich als Verkäuferkennung, wenn weder eine USt-IdNr. noch eine gesonderte Lieferantennummer vorliegt. Es findet keine Abfrage bei Finanzbehörden oder Banken statt.
- Angebote, Entwürfe und intern stornierte Belege bleiben beim normalen Druck. Dieses Profil umfasst keine XRechnung, keinen Versand über Peppol, keine Gutschriften und keine Sonderfälle wie Reverse Charge. Die fachliche Prüfung der eigenen Angaben und der Empfängervorgaben bleibt erforderlich.

Die Tests verwenden die Regeln von [ZUGFeRD 2.5.2 / Factur-X 1.09.2](https://www.ferd-net.de/publikationen-produkte/publikationen/detailseite/zugferd-252-deutsch) und prüfen zusätzlich [ZUGFeRD 2.6 / Factur-X 1.10](https://www.ferd-net.de/publikationen-produkte/publikationen/detailseite/zugferd-26-deutsch). Weitere Hinweise gibt das [Bundesfinanzministerium zur E-Rechnung](https://www.bundesfinanzministerium.de/Content/DE/FAQ/e-rechnung.htm).

## Bedienung

Für eine reguläre Rechnung das Leistungsdatum vor Abschluss oder Zahlung eintragen. Nach Auswahl von Datum und Betrag wird der Zahlungseingang im Journal erfasst. Eine irrtümliche Zahlung über die zugehörige Aktion mit Datum und Grund gegenbuchen. Zur Korrektur des Betrags anschließend die richtige Zahlung buchen. Der Ursprungsbeleg bleibt erhalten. Für neue Buchungen gilt spätestens der heutige Kalendertag. Später datierte Altposten bleiben bis zum Buchungstag im Journal als zurückgestellt gekennzeichnet und im JSON erhalten. Die Steuerberater-CSV berücksichtigt nur bereits wirksame Vorgänge. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Ein abgebrochener Rechnungsentwurf lässt das Angebot und die nächste Nummer unverändert. Die Aktionen nennen den zugehörigen Beleg.

Der Kundenstamm verwendet für Dialog und Abgleich dieselben sechs Felder einschließlich der USt-IdNr. Bei abweichenden Änderungen derselben Angabe stehen die gespeicherte und die eigene Fassung zur Auswahl. Die Prüfung umfasst Reload und JSON-Downloads. Es findet keine externe Prüfung von Kennnummern statt.

Neue Buchungen verwenden den aktuellen lokalen Kalendertag. Die Vorgabe für das Zahlungsziel liegt 14 Kalendertage später.

Achsen und Legende richten sich nach dem Farbschema. Unter dem Diagramm lassen sich Einnahmen und Ausgaben pro Monat als Liste öffnen.

## Browser testen

Wähle oben **Browser testen**. Der Test prüft Speicher und Dateizugriff. Für **ZUGFeRD** erzeugt er mit erfundenen Daten ein PDF im Arbeitsspeicher. Er liest die eingebettete `factur-x.xml` und vergleicht Profilkennung, Rechnungsnummer und Gesamtbetrag mit den Testdaten. Er verwendet keine eigenen Belegdaten, vergibt keine Rechnungsnummer und startet keinen Download. Die vollständige [Formatprüfung der Testrechnungen](docs/TESTS.md#zugferd-dateien-prüfen) läuft separat.

**Bestanden** bedeutet, dass ein kurzer Funktionstest gelungen ist. Bei Einschränkungen findest du neben dem Ergebnis einen Hinweis. Nach einer Änderung der Einstellungen kannst du **Erneut testen** wählen. Die Speicherprobe nutzt eine eigene temporäre Datenbank.

Mit Node.js und Playwright lässt sich der Dialog in Chromium und WebKit über `node tests/browser-check.cjs` prüfen.

## Lokal öffnen

Die Datei `index.html` herunterladen und direkt in einem aktuellen Browser öffnen. Für den Start wird kein Server benötigt. Die Browserdaten hängen vom Profil und vom Speicherort ab. Dateistart und Website können getrennte Bestände haben. Vor einem Browserwechsel wichtige Daten separat sichern.

Der Druck ist DIN-orientiert. Fachliche Einordnung siehe [§ 14 UStG](https://www.gesetze-im-internet.de/ustg_1980/__14.html), [§ 34a UStDV](https://www.gesetze-im-internet.de/ustdv_1980/__34a.html) und [§ 11 EStG](https://www.gesetze-im-internet.de/estg/__11.html). Die Anwendung ersetzt keine Steuerberatung.

## WebMCP nutzen

Wähle oben **WebMCP**. Dort siehst du, ob dein Browser die Werkzeuge dieser App registriert hat. WebMCP ist eine experimentelle Schnittstelle für KI-Assistenten. Die App funktioniert auch ohne sie.

1. Öffne diese Seite in einem Browser mit WebMCP und nutze einen kompatiblen Assistenten für den aktuellen Tab.
2. Wähle **Beispiel kopieren**, schließe die Hilfe und füge den Text beim Assistenten ein. Je nach Anbieter können Anfragen und Ergebnisse verarbeitet werden.
3. Falls **Hier testen** angezeigt wird, kannst du die Leseabfrage direkt im Browser ohne KI-Assistenten ausführen. Die Schaltfläche ruft nur das registrierte Werkzeug dieser Seite auf.

- **Rechnungen, Angebote und Buchungen zählen** (`get_eur_summary`) – „Wie viele Rechnungen und Angebote gibt es zusammen und wie viele Buchungen im EÜR-Buch?“ Das Werkzeug zählt Rechnungen und Angebote zusammen und Buchungen separat. Es gibt keine Namen oder Beträge zurück.

[WebMCP in Chrome testen](https://developer.chrome.com/docs/ai/webmcp?hl=de#local_webmcp) · [WebMCP-Spezifikation](https://webmachinelearning.github.io/webmcp/)

Mit Node.js und Playwright prüft `node tests/webmcp-help.cjs` die Hilfe in Chromium und WebKit. Der Test simuliert die WebMCP-Schnittstellen und die Zwischenablage.

## Prüfung und Lizenz

Der Programmcode steht unter der [MIT-Lizenz](LICENSE). Für die eingebetteten Schriften und das Farbprofil gelten die in der [Architektur](docs/ARCHITEKTUR.md#eingebettete-ressourcen) angegebenen Lizenzen.

## Nach einem Tab-Absturz

Öffne dieselbe Seite im selben Browserprofil. Bei einer lokalen HTML-Datei verwende den bisherigen Speicherort. Wenn beim Absturz ein Speichervorgang ausstand, prüft die App die letzte Zwischenkopie. Passt sie zum gespeicherten Ausgangsstand, übernimmt die App die Änderung automatisch.

Sind inzwischen andere Änderungen gespeichert, bleibt der aktuelle Stand erhalten. Klicke **Zwischenstand als JSON sichern** und vergleiche die Datei mit dem aktuellen Inhalt, bevor du etwas verwirfst. **Hinweis schließen** blendet die Meldung vorübergehend aus. **Zwischenstand verwerfen** löscht die betreffende Kopie erst nach Bestätigung.

Diese Hilfe gilt für Änderungen, die in den Speichervorgang gelangt sind. Offene Dialogentwürfe können verloren gehen. Die Zwischenkopie liegt vorübergehend im lokalen Browserspeicher. Ist dieser voll oder gesperrt, beachte die Warnung. Ohne Web Locks kann nach einem Absturz eine Wartezeit von 30 Sekunden mit erneutem Öffnen nötig sein. Sichere wichtige Daten zusätzlich als Datei. Das Löschen der Browserdaten kann auch die Zwischenkopie entfernen.

## Quellen und Lizenzen

Über **Quellen & Lizenzen** findest du die Lizenztexte auch in der heruntergeladenen HTML-Datei. Das [Quellenverzeichnis](docs/QUELLEN.md) trennt eingebettete Bestandteile, Referenzen, Dienste und Prüfwerkzeuge. Die [Testanleitung](docs/TESTS.md) erklärt die Prüfungen zur Wiederherstellung und zur Offline-Ansicht.
