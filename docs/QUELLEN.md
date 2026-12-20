# FinanzBuch Lokal · Quellen und Lizenzen

Die Schaltfläche **Quellen & Lizenzen** öffnet die Hinweise direkt in der HTML-Datei. Der Aufruf lädt keine Ressourcen nach. Links zu den Originalquellen führen aus der Anwendung heraus.

## Eigenes Projekt

Der eigene Anwendungscode steht unter der [MIT-Lizenz](../LICENSE). Copyright (c) 2026 Mark Zimmermann / GodModeAI2025.

## Enthaltene Quellen

| Quelle | Lizenz | Verwendung |
| --- | --- | --- |
| [Lato Regular und Bold](https://github.com/google/fonts/tree/main/ofl/lato) | OFL-1.1 | tyPoland Lukasz Dziedzic. Für das PDF reduziert und in „Buch Text“ umbenannt. |
| [sRGB-v2-magic.icc](https://github.com/saucecontrol/Compact-ICC-Profiles) | CC0-1.0 | saucecontrol. Eingebettetes Farbprofil für das Rechnungs-PDF. |

[Lizenztexte und Urheberangaben](PDF-LIZENZEN.txt) · [Aufbereitung und Prüfsummen der Originaldateien](../tools/pdf-assets.py). Das Beispiel-PDF nutzt dieselben Ressourcen.

## Zeichen und externe Dienste

Das GitHub-Zeichen verlinkt auf das jeweilige Repository. GitHub und das GitHub-Logo sind Marken von GitHub, Inc. [GitHub Brand Toolkit](https://brand.github.com/foundations/logo).

## Orientierung, Formate und Schnittstellen

Die folgenden Projekte dienen als Referenzen für Aufbau, Gestaltung und Prüfung. Die genannten Lizenzen betreffen die jeweiligen Vorlagen. Sie werden hier getrennt von mitgelieferten Komponenten aufgeführt.

- [Echo](https://github.com/GodModeAI2025/Echo/blob/main/LICENSE) · MIT
- [CollaborationDraw](https://github.com/GodModeAI2025/CollaborationDraw/blob/main/LICENSE) · Apache-2.0
- [Apple Design Skill · Dick Wu](https://github.com/dickwu/apple-design-skill/blob/main/LICENSE) · MIT
- [Apple Design · Emil Kowalski](https://github.com/emilkowalski/skills/blob/main/LICENSE) · MIT

Technische und fachliche Referenzen. Die Links führen zu den jeweiligen Herausgebern. Die Dokumente und ihre Originaltexte sind keine mitgelieferten Bibliotheken.

- [ZUGFeRD 2.5.2 / Factur-X 1.09.2](https://www.ferd-net.de/publikationen-produkte/publikationen/detailseite/zugferd-252-deutsch)
- [EN 16931 · Prüfarbeitsmittel](https://github.com/ConnectingEurope/eInvoicing-EN16931)
- [WebMCP · Entwurf](https://webmachinelearning.github.io/webmcp/)

## Entwicklung und Nachprüfung

Die folgenden Werkzeuge werden separat installiert. Ihre Lizenzen beziehen sich auf die Werkzeuge. Für die Benutzung der HTML-Datei ist keine Installation nötig.

- [axe-core](https://github.com/dequelabs/axe-core) · MPL-2.0
- [Playwright](https://github.com/microsoft/playwright) · Apache-2.0
- [Node.js](https://github.com/nodejs/node/blob/main/LICENSE) · MIT und separate Komponententexte
- [factur-x 7.10](https://pypi.org/project/factur-x/7.10/) · BSD-3-Clause für das Python-Paket, die Prüfartefakte haben eigene Herkunftshinweise
- [Mustangproject CLI 2.27.0](https://github.com/ZUGFeRD/mustangproject) · Apache-2.0 mit zusätzlichen Komponenten
- [veraPDF](https://docs.verapdf.org/develop/) · GPL-3.0-or-later oder MPL-2.0 laut Projekt, mitgeliefert im externen Prüfer
- [Poppler · pdftotext und pdfdetach](https://poppler.freedesktop.org/) · GPL, Version und Zusatzkomponenten siehe verwendeter Build
- [fontTools](https://github.com/fonttools/fonttools) · MIT
- [lxml](https://github.com/lxml/lxml) · BSD-3-Clause und Einzelhinweise
- [pypdf](https://github.com/py-pdf/pypdf) · BSD-3-Clause
- [SaxonC-HE](https://www.saxonica.com/license/terms.html) · MPL-2.0 und Drittkomponenten

Zum Prüfen der lokalen Ansicht siehe [Browser- und Funktionstests](TESTS.md).
