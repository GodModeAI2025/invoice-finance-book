# Technische Architektur – Rechnungs- & EÜR-Finanzbuch

- **Persistenz:** `IndexedDB` (`invoice-finance-book-db`) speichert den gesamten Finanzbestand inkl. eingebetteter Belegdateien (Data-URLs bis mehrere MB problemlos in IndexedDB), mit `localStorage`-Fallback für reine Strukturdaten.
- **Steuer- & Summenlogik:** Positionsnetto in Cent aus Einzelpreis und Menge, Rundung der Umsatzsteuer je Steuersatz, getrennte Ausweisung der USt-Sätze (19 %, 7 %, 0 %) sowie automatische Nullstellung und Hinweistext bei aktivierter Kleinunternehmerregelung (§ 19 UStG).
- **Druck-Rendering:** Dedizierter `#printSheet`-Container, der im `@media print`-Kontext exklusiv im DIN-A4-Format ausgegeben wird.
- **Export:** UTF-8-BOM-CSV im deutschen Buchungsstapel-Format (Semikolon-getrennt, Komma als Dezimaltrennzeichen) sowie versioniertes JSON inkl. UUID-Merge.

## Hybride Rechnung

`invoiceModel` führt die festgeschriebenen Parteien, Positionen, Steuergruppen und wirksamen Zahlungen für den Download zusammen. Die Währung ist EUR und beide Länder sind DE. Beim Status `issued` erfolgt die Prüfung vor dem Festschreiben. Die Vorschau erzeugt keinen Versand und keine Buchung. Im Moment des Downloads wird der gespeicherte Stand erneut gelesen. Ein zwischenzeitlich geänderter oder stornierter Beleg erfordert eine neue Vorschau.

`lineCents` rechnet bei Centpreisen und Mengen mit bis zu sechs Nachkommastellen mit ganzen Zahlen. Die Steuer wird bei neuen Rechnungen aus der Summe der gerundeten Nettopositionen je Steuersatz ermittelt. Das Merkmal `vatBasis = "category"` unterscheidet sie von älteren abgeschlossenen Belegen. Bei alten Belegen vergleicht der Export die bisher ausgewiesenen Beträge mit der Gruppenrechnung und blockiert bei Abweichung. Im Journal bleiben Zahlungen, Gegenbuchungen und die Aufteilung nach Steuersatz erhalten.

`invoiceXml` bildet die Rechnung in der CII-Syntax ab. Es verwendet den Belegtyp 380, den Profilbezeichner `urn:cen.eu:en16931:2017` und die Steuerkategorien S, Z oder E. Die optionale Käuferreferenz ist BT-10. Die Lieferantennummer ist BT-29. Bei ausschließlicher Steuernummer wird diese als BT-32 und zusätzlich als lokale Kennung BT-29 verwendet. Eine vorhandene deutsche USt-IdNr. wird separat als BT-31 ausgewiesen. Siehe [Regel BR-CO-26](https://docs.peppol.eu/poac/eu/pint-eu/trn-invoice/rule/BR-CO-26/). Eine hinterlegte IBAN wird nach der Prüfung mit dem Zahlungsweg SEPA-Überweisung abgebildet. Der Export erfindet keine Bankdaten.

`invoiceLayout` berechnet aus denselben Werten Zeilen, Seitenumbrüche und Summen. Die SVG-Vorschau und die PDF-Textoperatoren verwenden dieselben Glyphenbreiten und Koordinaten. Text außerhalb des Zeichenvorrats führt zu einem Hinweis. Das A4-PDF enthält durchsuchbaren Text, eingebettete TrueType-Schriften mit ToUnicode-Zuordnung, ein sRGB-Ausgabeprofil, XMP mit Factur-X-Erweiterung und genau eine zugeordnete Datei `factur-x.xml` mit `AFRelationship /Alternative`. Die XMP-Angabe `fx:Version=1.0` gehört zur Factur-X-Metadatenstruktur. Die geprüften Regelstände stehen im [Prüfplan](TESTS.md#zugferd-dateien-prüfen).

## Eingebettete Ressourcen

Beide Schriftschnitte „Buch Text“ sind für das PDF reduzierte und umbenannte Ableitungen von [Lato Regular und Bold](https://github.com/google/fonts/tree/main/ofl/lato) unter der SIL Open Font License 1.1. Die vollständige Lizenz samt Copyright ist in `index.html` unter `pdfLicense` eingebettet. Das [sRGB-v2-magic-Profil von saucecontrol](https://github.com/saucecontrol/Compact-ICC-Profiles) steht unter CC0.

Die HTML-Datei ist direkt lauffähig. Für eine reproduzierbare Aktualisierung der Ressourcen kann die Entwicklung mit `python3 tools/pdf-assets.py /pfad/zu/quelldateien` die eingebetteten Daten neu schreiben. Das Skript prüft die vier Quelldateien anhand ihrer SHA-256-Werte. Die Dateinamen und die verwendete FontTools-Version stehen im Skript. Es lädt keine Dateien herunter.

## Unterbrechung während des Speicherns

Noch vor der asynchronen Übergabe speichert `pendingEdit` die letzte angenommene Änderung samt Ausgangsstand in einem eigenen Eintrag von `localStorage`. Jeder Tab verwendet eine zufällige Kennung unter `invoice-finance-book:pending:v1:`. Eine neuere Änderung ersetzt in demselben Tab die vorherige. Nach erfolgreicher Übergabe wird nur die zugehörige Zwischenkopie entfernt. Eine gesperrte oder volle Ablage führt zu einem sichtbaren Hinweis. Die Kopie ist wie die regulären Anwendungsdaten im vertrauenswürdigen Browserprofil lesbar.

Beim Start berücksichtigt die App nur verwaiste Einträge. Sie prüft den Besitz per Web Lock oder verwendet ohne diese API einen Zeitabstand von 30 Sekunden. Bereits vorhandene identische Daten brauchen keine erneute Übernahme. Für die automatische Wiederherstellung müssen geladener Stand, Ausgangsstand und aktuelle Daten innerhalb der IndexedDB-Schreibtransaktion übereinstimmen. Sonst bleibt der gespeicherte Stand bestehen und die Zwischenkopie kann als JSON gesichert werden. Die App verspricht keine Wiederherstellung vor dem Auslösen der Speicherlogik, bei Speichermangel oder nach Löschen der Website-Daten.
