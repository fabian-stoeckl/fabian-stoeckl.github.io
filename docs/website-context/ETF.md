<!-- website-area: {"name": "ETF", "paths": ["Privat/ETFs/", "Privat/etfs/"]} -->
# Bereichsprotokoll: ETF

**Stand:** 31.12.2026. **Status:** Gesamtübersicht zuerst, Soll-Abweichung und jährliche Vermögensentwicklung veröffentlicht; bisherige Prognose und stabiles Menü bleiben erhalten.

## Geltungsbereich

- `/Privat/ETFs/`: `Privat/ETFs/index.html`.
- Instrumentenliste: `Privat/ETFs/etfs.json`; gespeicherte Werte/Metadaten: `Privat/ETFs/data/etf_data.json`.
- Abruf und Zeitplanung: `scripts/update_etf_data.py`, `.github/workflows/update-etf-data.yml`.
- Tests: `tests/annual.test.cjs`, `tests/fx.test.cjs`, `tests/data-status.test.cjs`, `tests/charts.test.cjs`, `tests/test_etf_update.py`.

## Aktueller Funktionsumfang und feste Entscheidungen

- Jahresperformance-Ansicht mit **zwei Reglern** für Start-/Endjahr; Fonds, gewichtetes Sparplanportfolio, ATX separat und Wechselkurse.
- Datenquelle **Yahoo Finance / yfinance** mit bereinigten Schlusskursen; kein unabgestimmter Datenprovider-Wechsel.
- Kursdatum und Abrufzeit klar trennen; zentraler Datenstand oben rechts. Keine zusätzlichen grünen „alles in Ordnung“-Felder je Fonds.
- Abgeschlossene **Xetra-Sitzungen** inkl. Feiertage beachten; Verzögerung von **bis zu zwei** abgeschlossenen Sitzungen tolerieren, Warnung bei mehr als zwei verpassten Sitzungen oder fehlenden verwertbaren Daten.
- Beim Abruffehler/regressiven Kursstand letzte gültige Daten behalten, Diagnosen nicht verschweigen; Abendabruf mit zusätzlichen Wiederholungsversuchen.
- Fondsbezogene Renditeannahmen sind Prognoseannahmen, keine zugesicherte Rendite. Die Kennzahlen aus `etfs.json` und dem aktuellen Datenbestand nicht frei rekonstruieren.
- Prüfungen dürfen **nicht** versehentlich `scripts/update_etf_data.py` laufen lassen, da dies Daten umschreibt.

## Relevante publizierte Änderungen

| Datum | Änderung | Nachweis |
| --- | --- | --- |
| 06.10.2026 | Xetra-Datumsvalidierung, Abrufzeit und Kursdatum getrennt, 2-Sitzungen-Toleranz, gültige Daten behalten, geplante Abrufe | [PR #16](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/16), gemergt |
| 06.10.2026 | Jahresrendite ab letztem Kurs des Vorjahres, korrekte Monatsachsen und Kalenderdarstellung | [PR #17](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/17), gemergt |
| 07.10.2026 | Vorübergehende Abruffehler innerhalb des Puffers machen den Updater nicht unnötig fatal | [PR #18](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/18), gemergt |

## Offenes / Prüfregeln

- Automatische Kurs-Commits ändern die Daten regelmäßig; **aktuellen** Zeitstempel und Actions-Lauf immer frisch prüfen, nicht aus diesem Protokoll zitieren.
- Keine weitere konkrete ETF-Produktänderung als offen belegt.


## Historischer Detailstand, übernommen am 18.10.2026

### Historische Anforderungen, recherchiert am 17.10.2026
Quelle: ältere Chats insbesondere 02.–07.10.2026 über Personal Context; technische Umsetzung anhand der zusammengeführten PRs #16–#18 und des aktuellen Repositorys geprüft. Kein vollständiges Gesprächsarchiv; damalige Chatberichte ohne Codebeleg sind unten als solche gekennzeichnet.

### Darstellung / Bedienung
- Einbindung in bestehende Website unter `/Privat/ETFs/`; Privat als erweiterbares Kachel-Dashboard.
- Jahresbereich ausschließlich mit Doppel-Schieberegler auswählen; alle Jahreslinien zwischen Start und Ende zeigen (Nutzerwunsch 02.10.). Jahreslinien 2025/2026; keine pauschale Umstellung auf andere Auswahltechnik.
- Normale grüne Kursstand-/Gesund-Felder pro Fonds entfernen; Abrufzeit und ältestes ETF-Kursdatum oben rechts reichen. Warnungen bei fehlenden/veralteten Daten bleiben sichtbar (Nutzerwunsch 06.10., Umsetzung #16).
- ETF-, gewichtete Sparplan- und Währungsauswertung; konkrete aktuelle Anzeige/Annahmen vor späteren Änderungen im Code lesen.

### Datenquelle / Frische / Fehler
- Yahoo Finance via yfinance bleibt im am 17.10. geprüften Updater die Quelle. EODHD war nur Vergleichskandidat; kein bestätigter Anbieterwechsel und kein bezahlter Plan beschlossen (#16 bestätigt keine Migration).
- Kursdatum klar von tatsächlicher Abrufzeit und letztem erfolgreichen aktuellen Abruf trennen. Einen erfolgreichen HTTP-Abruf nicht als aktuellen Kursstand ausgeben.
- Abgeschlossene Xetra-Handelssitzungen inklusive Feiertage und Sommerzeit berücksichtigen. Warnung erst bei mehr als zwei abgeschlossenen fehlenden Sitzungen; Wochenende/Feiertage zählen nicht. Fehlende nutzbare Daten sofort als Fehler.
- Bei Fehler, leerer Antwort oder rückläufigem Kursdatum letzte gültige Reihen erhalten; ältere Antworten dürfen neuere Daten nicht überschreiben.
- Browser kann Datenalter auch ohne neuen Serverabruf anhand mitgelieferter zukünftiger Xetra-Schlusszeiten erkennen. Portfolio/FX verwenden die dokumentierte Toleranz; konkrete FX-Kalenderlogik vor Anpassung lesen.
- Abrufprobleme innerhalb der Toleranz als Diagnose erhalten, aber keinen sichtbaren Fehlalarm oder roten Workflow allein deshalb auslösen. Fehlende Daten oder dritte versäumte Sitzung bleiben Fehler (#18).
- `last_successful_update_at` nur bei fehlerfreiem aktuellem Abruf fortschreiben, nicht bei toleriertem Fehler.
- Plan laut aktuellem Workflow: 21:37 UTC Mo–Fr; Wiederholung 06:37 UTC Di–Sa; zusätzlich Samstag 10:15 UTC. UTC-Zeiten nicht mit fixer österreichischer Ortszeit verwechseln.
- Getestete direkte und transitive Python-Abhängigkeiten fixieren. Updater niemals nur für einen Test ausführen; erst bewusst bei einem konkreten Datenauftrag.

### Rendite-/Diagrammgrundlagen
- Jahresrendite und ausgewählter Zeitraum ab letztem gültigen Schlusskurs des Vorjahres, damit die Bewegung am ersten Handelstag nicht verloren geht (#17).
- Sonderfall 2025: Startbasis 03.11.2025 erhalten. Falls Vorjahresbasis fehlt, verfügbare Basis verwenden und Teilzeitraum samt Referenzdatum sichtbar kennzeichnen.
- Gewichtetes Portfolio nur über gemeinsame gültige Datenpunkte rechnen; erwartete Rendite auf denselben Zeitraum beziehen.
- Monats-/Tagesvergleich auf Schaltjahr-Referenzkalender abbilden, 29. Februar erhalten; tatsächliche Monatsanfänge als Achsenticks statt pauschaler 31-Tage-Schritte. Originaldatum im Tooltip erhalten; schmale Ansichten dürfen Labels auslassen, aber keine Monate doppeln.
- Währungsdarstellung aus EUR-Sicht: steigende Linie = mehr EUR je Fremdwährungseinheit. Im Datenformat `foreign_per_eur` und in der Performance `eur_per_foreign` unterscheiden; Reziprozität und Einheiten prüfen.

### Technischer Ausgangspunkt (17.10.2026)
- `Privat/ETFs/index.html`, `Privat/ETFs/etfs.json`, `Privat/ETFs/data/etf_data.json`, `scripts/update_etf_data.py`, `.github/workflows/update-etf-data.yml`.
- Aktuelle 8 angezeigte ETFs: SXR8.DE, VWCG.DE, DBXJ.DE, IS3N.DE, SXR1.DE, 2B76.DE, G1CE.DE, XB4A.DE. Der ATX ist angezeigt, aber kein Bestandteil der im Quellcode gewichteten Sparplan-Reihe.
- Sparplan-Gewichte laut aktuellem Code: SXR8 35%, VWCG 20%, DBXJ 10%, IS3N 10%, SXR1 10%, G1CE 7,5%, 2B76 7,5%. Diese technische Dashboard-Konfiguration ist maßgeblich, ältere Strategiediskussionen mit anderen Tickern nicht ungeprüft übertragen. Keine Aussage über tatsächlichen Depotbestand.
- Relevante Tests: fx.test.cjs, data-status.test.cjs, annual.test.cjs, charts.test.cjs, preview.test.cjs und Python-Updater-Tests. Keine Finanzdatenänderung während dieser Protokollrecherche.


### Verbindliches Design nach Nutzerkorrektur (20.10.2026)

- Der Nutzer hat klargestellt: **Nur** die Kacheln der Privat-Übersicht sollen auf ihren ursprünglichen gestalterischen Stand vor den Neon-Experimenten zurückgesetzt werden. Das ETF-Dashboard soll **nicht** auf das alte hellgraue Farbschema zurückgestellt werden.
- Deshalb bleibt `Privat/index.html` unverändert im Originalstand (SVG-Kacheln in Blau, Braunorange und Dunkelgrün), während `Privat/ETFs/index.html` exakt das in PR #41 freigegebene und veröffentlichte warme ETF-Design erhält. ETF-CSS-Token und Diagrammfarben kommen aus Merge-Commit `a58a68788616b5969f1ad3f9899b1ebbc6c18f9c`.
- Auch `tests/charts.test.cjs` entspricht wieder PR #41 und prüft die warmen ETF-Farben gegen die Morgenzeitung. Andere Website-Bereiche, Ausgaben und ETF-Daten bleiben unverändert.
- PR #46 setzte zwischenzeitlich irrtümlich **auch** die ETF-Farben zurück; diese Fehlinterpretation ist korrigiert. Für spätere Wünsche gelten die beiden getrennten Entscheidungen: alte Kunst-Kacheln auf `/Privat/`, warme ETF-Farben auf `/Privat/ETFs/`.

## 22.12.2026 – Neustart 2027 und Depot-Prognose (freigegeben und veröffentlicht)

- Nutzerfreigabe zur Veröffentlichung nach erfolgreichen Prüfungen am 22.12.2026, einschließlich korrigierter vollständig sichtbarer Jahresend-Zielkreise. Freigegeben wurde die vollständige interaktive Designvorschau mit fiktiven Daten; echte Website verwendet keine fiktiven Kursreihen.
- Beide Ansichten starten am 01.01.2027, bestehendes warmes Design, Doppelregler, sechs Einzel-ETFs, gewichtet gesamt, ATX separat; Wechselkurse unverändert nur in der Performance. 2026-Schlusskurse bleiben als Berechnungsbasis gespeichert; keine rückwirkende Änderung an gespeicherten Finanzdaten.
- Sparplan: SXR8 350 €, VWCG 225 €, DBXJ 100 €, IS3N 125 €, SXR1 100 €, IUSN 100 € monatlich; keine Energy/Robotics-Karten. Neuer Fonds: iShares MSCI World Small Cap UCITS ETF USD (Acc), IE00BF4RFH31, IUSN.DE, Modellrendite vorläufig 7 %. Bestehende Einzelannahmen unverändert, Sparraten-gewichtete Annahme 7,52325 % p.a.
- Neue Sicht summiert sechs einzeln aufgezinste Depotwerte, 1.000 € monatlich zum 2. bzw. nächsten regulären Xetra-Handelstag (Modellannahme; erster modellierter Termin 04.01.2027). ATX ohne Sparrate mit vorläufiger 6-%-Annahme. Renditeannahmen inkl. Thesaurierung und angenommener interner Kosten, vor persönlicher KESt, ohne Spread; Steuerzahlung aus Verrechnungskonto. Kein separater Kursabruf zur Modellrechnung.
- Startwerte sind bis zum Screenshot ausdrücklich fiktiv (35.000 € plus 650 € ATX). Startwerte per ETF am 01.01. ergänzen, Demo-Kennzeichnung erst dann entfernen. Nutzer hat öffentliche Darstellung erlaubt; keine Screenshots ins Repository. Jahresstart = vorheriges Jahresende; Linien nur bis heute (Wien), Zielwert als eigener Kreis; vor Neustart keine Prognoselinie oder vorgetäuschte Kurse.
- Dateien: `Privat/ETFs/index.html`, `Privat/ETFs/etfs.json`, `tests/charts.test.cjs`, `tests/forecast.test.cjs`, `package.json`, dieses Protokoll. Kein manueller Kurs-Updater-Lauf. Automatischer Updater übernimmt die geänderte Liste beim nächsten regulären Abruf; bis dahin kann IUSN real keine Daten anzeigen.
- Rücknahmebasis: `dfc2ba9ebd44b5649be9b6dfb30ec8d3a49aab4c`; Branch `etf-2027-depot-prognose`. Lokale Tests mit Mockdaten; GitHub-CI/Deployment und Live-Check im PR dokumentieren. Freigabe erteilt; Merge nach erfolgreichen erforderlichen Checks, siehe nachfolgenden Prüfvermerk.

## Offen (Stand 22.12.2026)

- Am 01.01.2027 tatsächliche Einzel-Depotwerte und Sparplan-Ausführung verifizieren; Demo-Werte ersetzen.
- Small-Cap- und ATX-Renditeannahmen sind vorläufige Modellannahmen, keine zuverlässigen Jahresprognosen.
- Bestehende Altpositionen außerhalb der sechs ETFs und ATX sind nicht in der Prognose enthalten; Vergleich mit demselben Bestand.

## Veröffentlichung und Live-Kontrolle am 22.12.2026

- [PR #391](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/391), geprüfter Stand `8b1380536739b2063c80a3a75a50eab30668e55b`, Merge `40c9b8e703c33cc4d7c979045423512eb6632e26`. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51070455831) vollständig erfolgreich (Updater-Fehler-/Börsenkalendertests nur mit Fixtures, Kontext, ETF-Mathematik, Jekyll-Build, sechs Bildschirmbreiten, gesamte gebaute Vorschau), [Pressespiegel gate](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51070455816) erfolgreich. Lokale ETF-/Routen-/Kontextchecks und sechs responsive Browsertests ebenfalls bestanden. Keine lokale Jekyll-Installation.
- Reguläre automatische Kursaktualisierung durch den Merge ausgelöst; [Update ETF data](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51071657822) erfolgreich, einzig geänderte Datei im Kindcommit `0adc70487e98ca068dfeaae8f32bb2f8a16d7fd0`: `Privat/ETFs/data/etf_data.json`. Älterer Pages-Lauf wurde durch neueren Stand abgelöst; [Pages-Deployment](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51071757411) completed/success für diesen Kindcommit.
- Öffentliche [ETF-Seite](https://www.fabian-stoeckl.com/Privat/ETFs/) am 22.12. tatsächlich im Browser geöffnet und zwischen Jahresperformance und Depot-Prognose umgeschaltet. Sechs Fonds (inkl. IUSN), gewichtetes Gesamt und ATX sichtbar, 2027 als erster Zeitraum; keine erfundenen Ist-Kurse. Modellstatus zeigt Start am 01.01.2027, 35.000 € fiktiver Startwert (ohne ATX), 50.141 € fiktiver Zielwert, ATX separat 650 € Start / 689 € Ziel; Zielkreise im sichtbaren Chart vollständig. Keine Seiten-JavaScript-Fehler festgestellt. Live-Mobilprüfung nicht vorgenommen, responsive Prüfung auf Mock- und Buildstand erfolgreich.
- Kalendereintrag am 01.01.2027 12:00 Uhr (Wien) zur Zusendung der tatsächlichen Depotwerte bestätigt. Keine tatsächlichen Depotwerte publiziert. Dokumentationsnachpflege erfolgt über eigenen PR.

## 22.12.2026 – Erweiterung der Depot-Prognose (freigegebener Entwurf)

- Autorisiert: Vermögensaufteilung nach Anfangsvermögen, kumulierten Einzahlungen und Wertzuwachs (Modellstand sowie Jahresziel), modellierte Gewichte gegen monatliche Sparplangewichte; keine Ist-Depotlinie, keine Broker-Anbindung und kein Rebalancing. ATX bleibt separat.
- Dritter Reiter Langfristprognose: exakt 25 volle Kalenderjahre 2027–2051, Basis je ETF wie bisher, pessimistisch/optimistisch als illustrative ±3 Prozentpunkte je Fonds. Inflation standardmäßig 2 %, einstellbar 0–10 %, nominale Sparraten konstant. Inflationsbereinigung in Kaufkraft vom 01.01.2027, keine Steuern oder Änderungen der bestehenden Sparplanannahmen. ATX separat als Modell mit 3/6/9 %.
- Die bisherige Jahresperformance, Depot-Prognose, sämtliche Kursdateien, Datenprovider und fiktiven Startwerte bleiben bestehen. Die Zusatzwerte werden ausschließlich aus dem vorhandenen Modell abgeleitet; Demohinweis bleibt bis Bestätigung.
- Technischer Monitor `.github/workflows/monitor-etf.yml` täglich 09:15 UTC sowie initial nach Merge und manuell: lesender Browsercheck der veröffentlichten Seite auf Desktop/Mobil, Verfügbarkeit, Datenfrische (zwei Xetra-Sitzungen bzw. FX-Werktage), Berechnungen und Darstellungsfehler. Wiederholungen bei vorübergehenden Fehlern; bei bleibendem Problem fehlgeschlagener Actions-Lauf und ein zugewiesenes GitHub-Issue (offene gleichnamige Issues verhindern Duplikate). Benachrichtigung über GitHub gemäß persönlichen Einstellungen; keine Erfolgs-Issues und kein verändernder Updater-Aufruf.
- Änderung: `Privat/ETFs/index.html`, `tests/forecast.test.cjs`, `tests/charts.test.cjs`, `scripts/monitor-etf.cjs`, `tests/monitor-etf.test.cjs`, `.github/workflows/monitor-etf.yml`, `package.json`, dieses Protokoll. Rücknahmebasis: `20befec29ffcc032a8f5790c3591de7eeba55b9d`. Nutzer hat Veröffentlichung nach Tests ausdrücklich freigegeben, ohne weitere Freigaberunde. GitHub-Checks, Deployment und Live-Kontrolle werden nach Durchführung dokumentiert.

## Offen – Erweiterung

- Tatsächliche Depotwerte weiterhin ab 01.01.2027 nach Screenshot einpflegen.
- Live-Monitor-Erstlauf und GitHub-Benachrichtigungszustellung überprüfen; kein absichtlich erzeugtes Problem oder Test-Issue im öffentlichen Repository.

## Veröffentlichung der vier Erweiterungen am 22.12.2026

- [PR #393](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/393), final geprüfter Stand `c4fb331effd03c19ffe622ca730d09dbe7066301`, Merge `84960bf7e5d138f0b229a32dbc1f606b84043ab1`. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51076439223) und [Pressespiegel gate](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51076439211) erfolgreich. Lokale ETF-/Kontextchecks, sechs Browserbreiten (320–1440 px), Datenausfall vor Neustart und Frischeprüfung gegen die jüngsten veröffentlichten Kursdaten bestanden.
- [Pages-Deployment](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51076893683) und [erster Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51076896595) erfolgreich für den Merge. Öffentliche Seite zusätzlich im Browser tatsächlich geöffnet, beide Prognosereiter bedient: Jahresziel 50.141 € = 35.000 € Start + 12.000 € Einzahlungen + 3.141 € Wertzuwachs (gerundet), sechs Gewichtungszeilen, 25-Jahres-Szenarien, Inflationssteuerung und ATX getrennt sichtbar. Keine tatsächlichen Depotwerte veröffentlicht. Die GitHub-Benachrichtigungszustellung bei einem Fehler wurde mangels echten Fehlers bewusst nicht ausgelöst.
- Monitor ist für 09:15 UTC täglich aktiviert; siehe Workflow. Erinnerung für den Depot-Screenshot zum 01.01.2027 bleibt bestehen.

## 22.12.2026 – Darstellungs- und Rundungskorrektur (freigegebener Entwurf)

- Auftrag: Prozentachsen und Tooltips in allen drei ETF-Ansichten überprüfen, Rundungsartefakte wie 7.200000000000001% beseitigen; Veröffentlichung nach Tests ausdrücklich freigegeben. Keine Änderung der Berechnungen, Bestände, Sparraten, Daten oder des Designs.
- Prozentachsen auf bis zu zwei Nachkommastellen begrenzen, deutsches Zahlenformat und Leerzeichen vor Prozentzeichen; Prozent-Performance mit zwei Dezimalstellen. Euro-Formatierung bleibt unverändert. Browser-Regression prüft Achsen, tatsächliche Ticks und Tooltip-Callbacks über alle drei Ansichten, inklusive typischer Gleitkommafehler und negativer Null.
- Dateien: `Privat/ETFs/index.html`, `tests/charts.test.cjs`, dieses Protokoll. Rücknahmebasis: `4d5c42e19295d6ab74f3e5005fe840e0b74a7a0e`. Tests, Vorschau, Deployment und Live-Kontrolle werden nach Durchführung dokumentiert.

- Ergänzender Nutzerwunsch: separate ATX-Langfrist-Szenario-Karten vollständig aus drittem Reiter entfernen. ATX-Jahresperformance und ATX-Depot-Prognose bleiben separat unverändert; Modellberechnungsfunktionen und Daten bleiben erhalten.

## 22.12.2026 – Bereinigung und Verständlichkeit (PR #395, freigegebener Entwurf)

- Prozentachsenformatierung und ATX-Entfernung ausschließlich aus Langfristansicht wie oben. Inflation als Dropdown 1,5/2,0/2,5 %; Standard 2 %. Keine Änderung von Finanzdaten oder Rendite-/Sparplanannahmen. Die bereits bestehenden festen Sparratengewichte werden jedes Jahr erneut angewendet; kumulierte Performance nutzt dieselben Anfangsgewichte für den gesamten Zeitraum. Jahreskurven und Kurse automatisch, kein jährlicher Depot-Upload erforderlich. Nutzer wünscht dauerhaft verständliche Texte ohne Neustart-/Screenshot-Hinweise. Nur dezenter automatischer Demohinweis in Prognose-Status solange Startwerte fiktiv sind.
- Unter Langfristgrafik dynamische Sparplan-Tabelle je ETF (Rate, Gewicht, Basisannahme), verständliche Erklärung der gewichteten Durchschnittsrendite. Nur Jahresziel-Karte statt doppelt Modellstand/Jahresziel; Anteil Wertzuwachs zusätzlich. Langfrist-Aufteilung für Basisszenario nominal oder real: Anfangsvermögen plus kumulierte Einzahlungen zu jeweiliger Kaufkraft (bei realer Darstellung auf 2027 diskontiert) plus verbleibender Wertzuwachs. Gewichte-Tabelle bleibt, Spalte „Modellanteil“ erläutert rechnerischen Anteil zum Stichtag.
- Änderungen an HTML, Browser-/Modell-/Jahrestests und lesendem Live-Monitor inkl. Trigger nach Änderungen am Dashboard. 25-Jahres-Horizont bleibt unverändert; fortlaufende jährliche Depot-Modellwerte ohne zusätzliche Kursdaten. Nutzer hat ausdrücklich Tests und Veröffentlichung ohne weitere Freigabe beauftragt. Rücknahmebasis aktuelles main `6b282a93679276d0a6e82598302afc5cf9790c52` (enthält aktuelle Kursdaten; nicht rücksetzen). Deployment-/Live-Test ausstehend.

## Veröffentlichung PR #395 und Live-Prüfung am 22.12.2026

- Geprüfter Head `a593b5663e57024ef22640923d3fd71bab5ba206`, Merge `da29c65f754676cb423fef081c5c2745418df302`. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51086370867) und [Pressespiegel gate](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51086370940) erfolgreich. Lokale ETF- und Kontextprüfungen, sechs responsive Browserbreiten (320–1440 px), drei Dropdown-Werte, Vorstart und Abruffehler bestanden. Kursdatenänderung auf main erhalten. [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51086762955) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51086767676) erfolgreich. In echtem Browser alle drei Reiter und reale Darstellung mit 2,5 % geöffnet: Jahresziel 50.141 €, Langfrist-Basis nominal 1.103.961 €, real bei 2,5 % 595.466 €; korrekte Aufteilung, Sparplan und kein ATX im Langfristreiter sichtbar. Prozentzeichen in den Szenario-Renditen fehlte trotz korrekter Rechenwerte; kleiner Folgefix mit Regression und Monitorprüfung vorgelegt. Keine tatsächlichen Depotwerte publiziert.

- Abschluss Prozentzeichen-Fix: [PR #396](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/396), geprüfter Stand `2297d8e8fd4abed2ab0f24c98d733a15d31542c4`, Merge `4572f699bec519f1b9fd28317be9305ba2cc2dd2`. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51087441806), [Pressespiegel gate](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51087441862), [Pages-Deployment](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51087841680) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51087845393) erfolgreich. Live-Monitor auf 390/1440 px prüft Prozentzeichen, Dropdown, Aufteilung und Sparplanübersicht; kein künstlicher Alarm. Lokale ETF-/Kontextchecks und responsive Szenario-Browsertests bestanden. Startwerte bleiben fiktiv, keine manuelle Kursaktualisierung. Rücknahmebasis für Folgefix `da29c65f754676cb423fef081c5c2745418df302`.


## 22.12.2026 – Gestapelte Langfristgrafik und Inflationsauswahl (freigegebener Entwurf)

- Feste Sparplan- und Performancegewichte gelten für tatsächliche und erwartete Kursperformance gleichermaßen, getrennt von modellierten Depotanteilen; tatsächliche Depotbestände sind nicht bekannt. Bezeichnung „Durchschnittliche Renditeannahme gemäß Sparplan“.
- Zusätzliche gestapelte Flächengrafik im Basisszenario: 01.01.2027 und 25 Jahresenden bis 31.12.2051. Anfangsvermögen, kumulierte Einzahlungen und Wertzuwachs ergeben in jedem Jahr den modellierten Gesamtwert. Nominal/real werden synchron zur bestehenden Szenariografik und Endwertkarte gerechnet. Inflationsauswahl bleibt auch im nominalen Modus bedienbar; Auswahl wechselt direkt zu real, Standard für real 2 %. Keine Änderung von Finanzdaten, Sparraten, Renditeannahmen, fiktiven Startwerten oder ATX.
- Betroffene Dateien: ETF-HTML, forecast-/charts-Tests, lesender Live-Monitor, dieses Protokoll. Ausgangsstand cbae5540ead04edc177d43f63a2be75d6dc7060c. Veröffentlichung einschließlich Tests ausdrücklich beauftragt. GitHub-Checks, Deployment und Live-Kontrolle ausstehend.

## Veröffentlichung und Live-Prüfung der gestapelten Grafik am 22.12.2026

- [PR #398](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/398), Head `00766ccf8ac8a4f4c0dabd4810e20bb2e612267d`, Merge `5e2200660ce1899f801e001b90488674de02335d`. Lokale ETF-/Kontext-/Routentests und responsive Chromium-Tests (320–1440 px, Fixture-Kurse; auch Vorstart und Abruffehler) erfolgreich, Desktop-/Mobil-Screenshots geprüft. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51090694375), [Pressespiegel gate](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51090694153) sowie [Verify main](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51091074614) vollständig erfolgreich.
- [Pages-Deployment](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51091072414) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51091075488) erfolgreich. Öffentliche Seite tatsächlich geöffnet, alle drei Ansichten geprüft, direkt aus nominaler Darstellung 2,5 % ausgewählt: automatische Umschaltung auf real; nominaler Basis-Endwert 1.103.961 €, real bei 2,5 % 595.466 € = 35.000 € + 224.064 € + 336.402 €. Live-Monitor prüft alle jährlichen gestapelten Daten und Pixelpositionen auf 390/1440 px. Keine tatsächlichen Depotwerte veröffentlicht, keine manuelle Kursaktualisierung und keine künstliche Alarmmeldung. Startwerte bleiben fiktiv; Erinnerung zum Screenshot am 01.01.2027 unverändert. Nutzer stellte klar, dass das frühere Dropdown im realen Modus bereits funktionierte; neue direkte Bedienung ist eine Komfortverbesserung.

## 22.12.2026 – Renditeverlauf und vereinfachte Depot-Prognose (freigegebener Entwurf)

- Branch etf-annual-model-returns, Rücknahmebasis b1be8af17e8a29fdbc12a1d87532e21d6fb071be. Umsetzung und Veröffentlichung beauftragt. Dashboard, Browser- und Modelltests sowie Live-Monitor angepasst.
- Depot-Prognose ohne Aufteilung, Gewichtstabelle und Vorstarttext in den Jahreskarten. Aufteilung nur langfristig. Inflation wieder ausschließlich bei realer Ansicht wählbar, Standard 2 %. Ersetzt das Verhalten aus #398.
- Neue nominale Basisrendite je Kalenderjahr nach Depotwerten am Jahresanfang versus feste Sparplangewichtung. Geldgewichteter Jahreszins aus Anfangsvermögen, 300 modellierten Zahlungen und Endwert mit der bisherigen Jahresbruchteil-Konvention. Ohne ATX. Fiktive Werte, Kursdaten, Modellannahmen und bestehende Vermögensprognosen unverändert. Modelltests bestanden, CI und Live-Prüfung ausstehend.

## 22.12.2026 – Veröffentlichung des Renditeverlaufs

- [PR #400](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/400), geprüfter Stand 8872f6d5e0ac65e522b62fb7fea263f1d39bead1, Merge 8cfbff75326b7c791b6dd9dc8bc2fe4dc4bd7cde. Freigabe zur Umsetzung erteilt. Lokale Modell-, Kontext- und Routentests, drei Ansichten auf sechs Breiten mit Testdaten einschließlich Vorstart und Abruffehler sowie Desktop- und Mobilvorschau erfolgreich. [Build und Browserprüfung](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51093869177) und Pressespiegel gate erfolgreich.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51094213330), [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51094216091) mit automatisiertem Browser auf der Produktionsseite bei 390 und 1440 px sowie Verify site auf main erfolgreich. Keine manuelle Prüfung auf physischem Gerät. Nominale Jahresannahmen mit fiktiven Startwerten 7,60 % (2027) und 7,87 % (2051), geldgewichtet 7,73 % p.a. Echte Startwerte weiterhin ausstehend.

## 22.12.2026 – Separate Zukunftsvorschau (freigegebener Entwurf)

- Auf Wunsch alle Ansichten mit simulierten Zukunftswerten ab 2027 zeigen. Branch etf-future-preview, Basis 16e05a69ef92099c88f0222a77ccf08c140c8352. Nur mit ?demo=1 gilt der simulierte Stichtag 30.06.2028. Kennzeichnung und Ausstieg in jeder Ansicht, deterministische Beispielkurse ohne Abruf oder Speicherung. Normaler Einstieg, Datenbestand und Modell unverändert.
- Dashboard-HTML und Browserprüfung einschließlich Rückkehr zur regulären Ansicht. Tests und Live-Prüfung ausstehend.

## 22.12.2026 – Zukunftsvorschau veröffentlicht

- [PR #402](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/402), Head 1c9b28b2cb6703bc8629532da915a512fa0f03a6, Merge 98c1b077eacee371c694ab903ac5a5c730ded539. Umsetzung der Vorschau beauftragt. Lokale Modell- und Kontextprüfung sowie Chromium-Vorschau bei 390 und 1440 px erfolgreich. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51101720456) einschließlich Rückkehr ohne simulierte Linien und Pressespiegel gate erfolgreich.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51102165160) und [Monitor der regulären Seite](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51102167500) erfolgreich. Alle drei Reiter der [Demo](https://www.fabian-stoeckl.com/Privat/ETFs/?demo=1) im öffentlichen Browser geprüft. Jahresende 2027 und Jahresanfang 2028 im Modell jeweils 50.141 €. Keine Änderung an gespeicherten Kursen. Echte Anfangswerte weiterhin ausstehend.

## 22.12.2026 – Depot-Prognose in Euro und Prozent (freigegebener Entwurf)

- Euro bleibt Standard. Prozent zeigt die zeitgewichtete Modellrendite ab Jahresbeginn bzw. erster Einzahlung für sechs ETFs, die Summe und den separaten ATX. Die täglichen Anfangswerte enthalten die jeweilige Rate. Die Rendite des Gesamtdepots folgt den modellierten Beständen. Vorschau, fiktive Anfangswerte, Jahresperformance und Langfristprognose bleiben erhalten.
- Privat/ETFs/index.html, tests/forecast.test.cjs, tests/charts.test.cjs, scripts/monitor-etf.cjs und dieses Protokoll. Branch etf-forecast-return-toggle, Ausgangsstand 75f0f845a00e3cf0fb703fa31ed93c5aa18549bb. Rücknahme über Revert des zugehörigen PR.
- Lokale Modellprüfung und Chromium-Vorschau aller drei Ansichten bei 390 und 1440 px erfolgreich. CI und Live-Prüfung ausstehend.

## 22.12.2026 – Umschalter veröffentlicht

- [PR #404](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/404), Head 121d6812e89a01a2bb13e120a8a59c90efdadab8, Merge aa8dcf034e45c7caac79b9706d7027b8de36bab0. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51106391944), Pressespiegel gate und [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51106821608) erfolgreich. Lokale Browserprüfung von 320 bis 1440 px bestanden.
- Öffentliche Demo im Browser geprüft. Euro voreingestellt, alle acht Karten auf Prozent umgeschaltet. Sparplan am 30.06.2028 bei +3,70 %, Jahresziel +7,59 %. [Automatischer Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51106826624) bei manueller Kontrolle noch in der Browserinstallation. Echte Anfangswerte ausstehend.

## 22.12.2026 – Zukunftsvorschau entfernen (beauftragter Entwurf)

- Die Vorschau aus PR #402 entfällt vollständig. Auch der alte Link mit ?demo=1 lädt die regulären Daten und verwendet das aktuelle Datum. Die drei Ansichten, Euro und Prozent sowie die gekennzeichneten vorläufigen Startwerte bleiben erhalten. Der Monitor zu PR #404 wurde inzwischen erfolgreich abgeschlossen.
- Privat/ETFs/index.html, tests/charts.test.cjs und dieses Protokoll. Branch etf-remove-future-demo, Rücknahmebasis 10ff9e82e60965ffd8041a04703330176067f39f. Browserprüfung einschließlich altem Link, CI und Veröffentlichung ausstehend.

## 22.12.2026 – Vorschau entfernt und Dashboard nachgeprüft

- [PR #406](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/406) mit Head 705d3711bdc301468a13a18479d46b4fd59e479e und Merge 22ac4658731934054ddae0231913ad92aa3b4d6c. Alte Demo-URL lokal mit regulärem Abruf geprüft. Sechs Browserbreiten, [CI](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51109140104), [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51109540282) und [Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51109541833) erfolgreich.
- Beauftragter Entwurf zur Nachprüfung auf etf-dashboard-clarity, Rücknahmebasis 22ac4658731934054ddae0231913ad92aa3b4d6c. Privat/ETFs/index.html, tests/charts.test.cjs, tests/fx.test.cjs und Protokoll. Ein Jahr ohne doppelten Regler, konsistente Jahresenden bis 2051, kompaktere Texte, ATX-Annahme nur in der Depot-Prognose, Wechselkurse mit Wiener Stichtag und eindeutigen Monatsmarken. Exakte Einzahlungssprünge ohne Zeitversatz. Erklärungen unterscheiden Anfangsbestand und zeitgewichtete Rendite. Fiktive Werte und Annahmen bleiben erhalten. Tests und Live-Prüfung der Nacharbeit ausstehend.

## 22.12.2026 – Nachprüfung abgeschlossen

- [PR #407](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/407), Head bd0c1c734a4acb21e56757763d990384ae35d59c, Merge 49b0a72c2eb46383a1a9abc5c97e449525a4c4a9. Beauftragte Nacharbeit nach lokalen Tests und [CI](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51110378222) veröffentlicht. Jahresregler erst bei mehreren Jahren sichtbar. [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51110768980) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51110774737) erfolgreich. Alte Vorschau-URL im öffentlichen Browser mit allen drei regulären Ansichten geprüft.
- Browserprüfungen von 320 bis 1440 px, Test mit deaktiviertem Beispielhinweis und Testbeträgen. Tägliche Kontrollrechnung mit identischen Einzahlungstagen stimmt für alle 25 Jahresenden in drei Szenarien auf Centebene überein. Kein Abgleich mit einem echten Depot oder tatsächlichen Ausführungstagen. Echte Anfangswerte und Abschalten des Beispielhinweises weiterhin ausstehend.

## 30.12.2026 – Startwerte und künftiger Jahresverlauf (Entwurf)

- Lokaler Branch etf-start-2027-values auf Basis von a2e21ec06584ea39575f8fff2a9691bb85f9190a. Depotstand nach Handelsschluss am 30.12. als Ausgangswerte für 2027, IUSN ohne Anfangsbestand, ATX separat. Altpositionen bleiben außerhalb des Modells. Kein Screenshot im Repository.
- Privat/ETFs/index.html, tests/forecast.test.cjs und tests/charts.test.cjs. Vollständige Jahreskurve in Euro und Prozent, zukünftige Segmente ab dem Wiener Stichtag gestrichelt. Die Standanzeige bleibt auf den Stichtag begrenzt. Jahresperformance, Sparraten und Kursdaten unverändert.
- Lokale Prognosevorschau auf 390 und 1440 px, Modelltests und Kontextprüfung erfolgreich. Browserprüfung 320–1440 px und Wechsel am Stichtag bestanden. Vorschau mit Jahresmitte und Langfristansicht als PDF vorgelegt. Veröffentlichung am 30.12.2026 freigegeben. GitHub-Build, Deployment und Live-Kontrolle ausstehend.

## 30.12.2026 – Veröffentlichung und Live-Prüfung

- [PR #427](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/427) nach Freigabe und erfolgreichen Tests zusammengeführt. Geprüfter Head aec500c22d9c3ef3870f7a115ce29fafa4686f9f, Merge 847c565f53b924ae927dd0e346cd6ae25a3a09c2. Rücknahme über Revert von #427. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52768019189) und [Pressespiegel gate](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52768019223) erfolgreich.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52768314085) und [Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52768316007) erfolgreich. Ausgeliefertes HTML identisch mit geprüftem Stand. Chromium mit HTTPS-Abruf über curl bei 390 und 1440 px, acht Karten, gestrichelte Jahresprognose, Euro-/Prozentumschaltung und Langfristszenarien geprüft. Keine Prüfung auf physischem Gerät. Der zukünftige Stichtagswechsel wurde lokal simuliert.
- Startwerte ersetzt. Keine Änderung an Kursdaten oder Sparraten. Tatsächlicher Ausführungstag bleibt eine Modellannahme. Reine Dokumentationsnachpflege auf docs-etf-live-427.

## 30.12.2026 – Ist-Schätzung in der Depot-Prognose (lokaler Entwurf)

- Nutzerkorrektur zum ersten Entwurf: kein zusätzlicher Reiter. Geschätzter Depotwert und Soll zum Kursdatum direkt in den acht bestehenden Karten. Grüne Linie in Euro für das jüngste ausgewählte Jahr. Sechs Sparplan-ETFs, ATX separat ohne geschätzte Zukäufe.
- Basis 05ca99ecb383565c819917cc0b9a3f0446c4b80f, Branch etf-ist-in-prognose. Aggregierte Ausgangsstückzahlen, monatliche Käufe zu Xetra-Schlusskursen am Modelltag. Bestätigte Monatsbuchungen ersetzen die Schätzung vollständig, auch bei ausgefallenen Raten. Keine Dokumente, Transaktions-IDs oder Kontodaten übernehmen. Quartalsabgleich nach Erhalt der Unterlagen.
- Privat/ETFs/index.html, tests/forecast.test.cjs, tests/charts.test.cjs und dieses Protokoll. Lokale Modelltests und Vorschau mit Schlusskursen vom 30.12. sowie simulierten Kursen zur Jahresmitte.

- 30.12.2026, weitere Anpassung im Entwurf. Die Sollkurve der Depot-Prognose ist bis Jahresende durchgezogen, der grüne Ist-Verlauf endet mit dem letzten Kurs. Die Strichelung der anderen Ansichten bleibt erhalten. Änderung an HTML und Browserprüfungen, keine Änderung der Berechnungen. Veröffentlichung einschließlich Stückzahlen nach PDF-Vorschau f75adcb am 30.12. freigegeben. Kontext, Modelltests und Chromium 320–1440 px bestanden. CI, Deployment und Live-Kontrolle ausstehend.

## 30.12.2026 – Ist-Schätzung veröffentlicht

- [PR #429](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/429), freigegebene Vorschau f75adcb, geprüfter Head a49016c0d0a7e5c65cc919b6338de74df4a5bb9c, Merge 4b7c94652146f3ba57833d79627bf5ffd2bf5f33. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52779413396) und Pressespiegel gate erfolgreich. Rücknahme über Revert von #429.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52779720563) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52779723025) erfolgreich. HTML identisch mit freigegebenem Stand. Chromium mit HTTPS-Abruf über curl bei 390 und 1440 px, drei Reiter, acht Schätzwerte, separater ATX und durchgezogene Prognose bis Jahresende geprüft. Grüne Linie ab ersten Kursen 2027, vorab lokal mit simulierten Tageskursen getestet. Keine Prüfung auf physischem Gerät.
- Offen bleibt der regelmäßige Abgleich tatsächlicher Ausführungen. Keine manuelle Kursaktualisierung. Dokumentationsnachpflege auf docs-etf-live-429.

## 30.12.2026 – Ein laufender Depotwert (Entwurf)

- Branch etf-ein-startwert, Basis aa981ab5898813047916d51165fb08b0da834d88. Privat/ETFs/index.html, tests/charts.test.cjs und tests/forecast.test.cjs. Ein Startwert je Karte bis zum ersten neuen Kurs, danach ein Depotwert zum Kursdatum. Keine Stückzahl- und Kursdetails, kein paralleler Sollbetrag. Prognoselinie und Jahresziel bleiben im Entwurf sichtbar.
- Quartalsweise bestätigte Ausführungen in confirmedMonths ersetzen Modellkäufe rückwirkend ab dem jeweiligen Ausführungstag. Dafür sind Ausführungsdatum und Anteile nötig oder Kaufbetrag und Ausführungskurs je Kauf. Keine Änderung an Kursdaten oder tatsächlichen Buchungen.
- Vorschau zum Jahreswechsel, vollständige Tests, Freigabe, Veröffentlichung und Live-Prüfung noch offen.

## 30.12.2026 – Ein laufender Depotwert veröffentlicht

- [PR #431](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/431), nach Freigabe und erfolgreichen Tests (Verify site 52843803877, Pressespiegel gate 52843803913) zusammengeführt. Head 935e634d468228ae48dd5bc29741f1686c69aeff, Merge 1797056084a2bafb3666d81db8c8d607fee035f6. Rücknahme über Revert von #431.
- Startwert zum 01.01.2027 in der Vorschau bei 390 und 1440 px geprüft. [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52846765561) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52846767303) erfolgreich. Öffentliche HTML-Datei per HTTPS bytegleich mit dem geprüften Stand. Automatische Browserprüfung auf 390 und 1440 px, kein physisches Gerät. Quartalskorrektur mit Testdaten geprüft. Die tatsächlichen Ausführungen sind nach Erhalt abzugleichen. Nachpflege auf docs-etf-live-431.

## 30.12.2026 – Startwert in der Jahresbox (Entwurf)

- Branch etf-start-in-jahresbox, Basis 02a7312d24b43e90e7c2aae501b5b6c111862939. Privat/ETFs/index.html und tests/charts.test.cjs. Großer geschätzter Ist-Wert mit Datum, fester Modellstart je Jahr in der Euro-Jahresbox neben dem Jahresziel. Gleiche Centwerte zum Start 2027. Keine Änderung der Berechnungen, Kursdaten oder Ausführungstermine.
- Vorschau, Freigabe, vollständige Tests und Veröffentlichung ausstehend.

## 30.12.2026 – Startwert in der Jahresbox veröffentlicht

- [PR #433](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/433), Head 7b59ba98866a08085e1ffcc59aeba2cf53a2b871, nach Freigabe und erfolgreichen Tests (Verify site 52848111085 und 52848107030, Pressespiegel gate 52848111255) zusammengeführt als 376e2412210c0ad23900f43a689c4b44e176e23b. Rücknahme über Revert von #433.
- Vorschau für 390 und 1440 px zum 01.01. geprüft. [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52848413017) erfolgreich, öffentliche HTML-Datei per HTTPS bytegleich mit der geprüften Version. [Browser-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52848414809) während der Bereitstellung erfolgreich. Keine Prüfung auf physischem Gerät.
- Weiterhin kalendertägliche Modellrendite, kein Wechsel auf Handelstage. Quartalsabgleich nach Erhalt der Ausführungen. Dokumentationsnachpflege auf docs-etf-live-433.

## 30.12.2026 – Einheitliche Nachkommastellen (Entwurf)

- Branch etf-einheitliche-cent, Basis 2bcc38494623b709209c9ef01461b306e67df9ba. Privat/ETFs/index.html und tests/charts.test.cjs. Ist-Wert, Sparrate, Startwert und Jahresziel in der Depot-Prognose mit zwei Nachkommastellen. Achsen weiterhin in ganzen Euro. Keine Änderung der Berechnungen oder Kursdaten.
- Vorschau, Freigabe, vollständige Tests und Veröffentlichung offen.

## 30.12.2026 – Centbeträge veröffentlicht

- [PR #435](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/435) nach Freigabe und erfolgreichen Tests zusammengeführt, Head fb3329922e90535e10e605aea6c2b3971c243597, Merge 1c3488d2fc5bb48dcf46b414b14c2cb51216b4cc. Die Browserprüfung trennt das folgende Datum vom Betrag. Freigegebene Vorschau bei 390 und 1440 px unverändert, Verify site 52849504946 und 52849499247 erfolgreich. Rücknahme über Revert von #435.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52849827420) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52849828969) erfolgreich. Öffentliche HTML-Datei per HTTPS bytegleich mit der geprüften Version. Kein Test auf physischem Gerät. Nachpflege auf docs-etf-live-435.

## 30.12.2026 – Stabiles Menü (Entwurf)

- Branch etf-ruhiges-menue auf Basis der veröffentlichten Centbeträge mit Dokumentationsnachtrag #436. Privat/ETFs/index.html und tests/charts.test.cjs. Gemeinsame Überschrift und Kursangaben, feste Positionen für Einheiten, Kaufkraft und Inflation. Nicht verfügbare Optionen sind deaktiviert. Bei mehreren Jahren bleibt die Jahresauswahl in der Langfristansicht sichtbar und gesperrt. Erläuterungen sind unter „Zur Berechnung“ erreichbar.
- Modell-, Kontext- und Routentests bestanden. In Chromium bei 320, 390 und 1440 px identische Menühöhe beim Wechsel der drei Ansichten je Breite. Separate interaktive Menüvorschau ohne Depotinhalte. Keine Änderungen an Kursdaten oder Berechnungen. Vollständige CI, Freigabe, Veröffentlichung und Live-Prüfung offen.

## 30.12.2026 – Stabiles Menü veröffentlicht

- [PR #437](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/437) nach Freigabe und erfolgreichen Tests zusammengeführt, Head 0dc1c76e61880b5646f30f97e7c72a8d4a95e9d5, Merge d84dd30c8108ad7b3fb7019df753819efb54d835. Verify site 52850629709 und 52850481459 sowie Pressespiegel gate 52850629733 erfolgreich. Rücknahme über Revert von #437.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52850925458) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52850927114) erfolgreich. Öffentliche HTML-Datei per HTTPS bytegleich mit der freigegebenen Version. Öffentliche HTML- und Kursdateien in Chromium mit lokalem Chart.js geprüft. Bei 320, 390 und 1440 px pro Breite identische Menühöhe in allen drei Ansichten, kein horizontaler Überlauf. Euro, Prozent, nominale und reale Darstellung sowie deaktivierte Optionen geprüft. Kein physisches Gerät. Nachpflege auf docs-etf-live-437.
- Keine Änderung an Kursen, Sparraten oder Modellrechnung. Quartalsabgleich nach Erhalt der Ausführungen bleibt offen.

## 30.12.2026 – Nur verfügbare Optionen in der zweiten Reihe (Entwurf)

- Branch etf-nur-aktive-optionen, Basis 5891e7b6006f4d7431ec5ea037b915e9529630b4. Privat/ETFs/index.html und tests/charts.test.cjs. Ändert die bisherige Darstellung der deaktivierten Einheiten und Auswahlfelder aus #437. Performance ohne Zusatzoptionen, Prognose mit Euro und Prozent, 25 Jahre mit Kaufkraft und nur bei realer Darstellung mit Inflation. Eine Zeilenhöhe bleibt reserviert. Jahresregler und Berechnungen unverändert.
- Interaktive Menüvorschau und Sichtbarkeit bei den Ansichtswechseln in Chromium geprüft. Modelltests bestanden. Vollständige CI, Freigabe, Veröffentlichung und Live-Kontrolle offen.

## 30.12.2026 – Nur verfügbare Optionen veröffentlicht

- [PR #439](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/439) nach Freigabe und erfolgreichen Tests zusammengeführt, Head 6861c619c1b2f606b0c169a0d3fca96ff3b553d7, Merge ae7862640406f34cc0bd3669751ec3111f7c1faf. Verify site 52852834387 und 52852828737 sowie Pressespiegel gate 52852834389 erfolgreich. Rücknahme über Revert von #439.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52853192168), [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52853193743) und Verify site 52853193701 erfolgreich. Öffentlich abgerufenes HTML bytegleich mit der geprüften Version. In Chromium mit öffentlichen HTML- und Kursdateien und lokalem Chart.js bei 320, 390 und 1440 px geprüft. Menühöhe beim Wechsel konstant, keine horizontalen Überläufe. Zweite Zeile bei Performance leer, bei Prognose Euro und Prozent, bei 25 Jahren Kaufkraft sowie bei realer Darstellung Inflation. Kein physisches Gerät. Nachpflege auf docs-etf-live-439.
- Berechnungen und Kursdaten unverändert. Quartalsabgleich nach Erhalt der Ausführungen weiterhin offen.

## 30.12.2026 – Hinweis unter Performance (Entwurf)

- Branch etf-performance-optionen, Basis 332a7be20b387b2ec1db79b286d8c170edd0ace2. Privat/ETFs/index.html und tests/charts.test.cjs. Unter Performance füllt „Optionen“ mit „Keine Option vorhanden“ die bisher freie zweite Zeile. Nur Text, ohne interaktives Feld. Andere Reiter und Berechnungen unverändert.
- Interaktive Vorschau auf 390 px mit Wechsel durch alle Ansichten und zurück geprüft. Einstellungsbereich jeweils 62 px hoch. Modelltests bestanden. Vollständige CI, Freigabe und Veröffentlichung noch offen.

## 30.12.2026 – Hinweis unter Performance veröffentlicht

- [PR #441](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/441) nach Freigabe und erfolgreichen Tests zusammengeführt, Head 6baf9cfa357436c8887f1d8d664b5c078b2a9578, Merge 6bd5787cb703d48ab4b31b145b1f026089817cac. Verify site 52854093389 und 52854089282 sowie Pressespiegel gate 52854093323 erfolgreich. Rücknahme über Revert von #441.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52855312306), [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52855312925) und Verify site 52855312917 erfolgreich. Öffentlich abgerufenes HTML bytegleich mit der geprüften Version. In Chromium mit öffentlichen HTML- und Kursdateien und lokalem Chart.js bei 320, 390 und 1440 px geprüft. „Keine Option vorhanden“ nur unter Performance sichtbar, Menühöhe beim Wechsel konstant, keine horizontalen Überläufe. Kein physisches Gerät. Nachpflege auf docs-etf-live-441.
- Berechnungen und Kursdaten unverändert. Quartalsabgleich nach Erhalt der Ausführungen weiterhin offen.

## 31.12.2026 – Gesamtübersicht und jährliche Vermögensentwicklung (Entwurf)

- Branch etf-portfolio-overview, Rücknahmebasis 42b02f904818e8b3704a928578790cf505a29097. Die Gesamtkarte steht vor den sechs Einzel-ETFs in Performance und Prognose. In der Euro-Prognose zeigt sie die Differenz zwischen geschätztem Depotwert und Soll am selben Schlusskurstag. Kein Sollvergleich bei fehlenden Kursen oder vor dem ersten neuen Kurs.
- Aufklappbare Jahresdetails in der Gesamtkarte: Anfangswert, Netto-Einzahlungen, Wertzuwachs, Endwert und effektive geldgewichtete Rendite für den gemessenen Zeitraum (nicht annualisiert). Schätzung aus bereits vorhandenen Kursen und Kaufannahmen. Bestätigte Monatsbuchungen ersetzen Schätzungen; optionaler tatsächlicher Zahlungsbetrag je bestätigter Ausführung ermöglicht die exakte Cashflow-Berechnung. Bei fehlendem Betrag weiterhin Schätzung, bei fehlenden/eindeutig nicht bestimmbaren Zahlungsdaten keine Rendite. Keine neuen Transaktionsdaten veröffentlicht. ATX ausgeschlossen; Steuern bleiben außen vor. Keine Änderung der Kursdaten, Sparplangewichte, Modelle oder Menüoptionen.
- Dateien: Privat/ETFs/index.html, tests/forecast.test.cjs, tests/charts.test.cjs und dieses Protokoll. Lokale ETF-Modell-, Kontext- und Routentests bestanden; Chromium-Browsertests bei sechs Breiten (320–1440 px), zusätzlicher vollständiger simulierte Kaufverlauf bei 320/390/1440 px mit Sollvergleich und Jahresdetails. Interaktive Vorschau mit ausdrücklich simulierten Kursen zum 30.06.2027. Jekyll lokal nicht verfügbar; vollständiger CI-Build, Freigabe, Veröffentlichung und Live-Prüfung ausstehend.


## 31.12.2026 – Gesamtübersicht veröffentlicht und live geprüft

- [PR #444](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/444) mit Head 308a592f452d4dd5feb0141b597a381b0b02fb25 nach ausdrücklicher Freigabe um 17:27 MEZ und erfolgreichen Tests zusammengeführt; Merge 3fb33cbae7daaf5b4d17f022b279aba249af495f. Rücknahme über Revert von #444. [Verify site](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52999361411), [Pressespiegel gate](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52999361506) sowie Verify site 52999346324 erfolgreich.
- [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52999628780) und [Live-Monitor](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/52999630862) für den Merge erfolgreich. Öffentliche HTML-Datei am 31.12. um 17:29 MEZ per HTTPS bytegleich mit dem freigegebenen Stand; öffentliche HTML- und Kursdateien mit lokalem Chart.js in Chromium bei 390 und 1440 px geprüft. Gesamtkarte zuerst in Performance und Prognose, aufklappbare Jahresdetails, korrekter Hinweis vor ersten Kursen 2027, keine vorgetäuschte Soll-Abweichung, Euro/Prozent und 25 Jahre funktionsfähig, keine Seitenfehler oder Überläufe. Keine Prüfung auf physischem Gerät. Der positive Testfall mit Soll-Abweichung und Rendite wurde vorab mit simulierten Kursen geprüft.
- Keine Änderung an Kursdaten, Sparraten oder bestehenden Prognoseannahmen, kein manueller Daten-Updater. Für den Quartalsabgleich werden neben Datum und Anteilen die tatsächlichen Kaufbeträge benötigt; keine Veröffentlichung neuer privater Transaktionsdaten ohne Freigabe. Reine Dokumentationsnachpflege auf docs-etf-live-444.

## 31.12.2026 – ETF-Vergleich und Vermögensmeilensteine (Entwurf)

- Branch etf-vergleich-meilensteine, Rücknahmebasis d02f4d986e6d627433d739d7c604f4b92101db78. Privat/ETFs/index.html, scripts/update_etf_data.py, tests/forecast.test.cjs, tests/charts.test.cjs, tests/test_etf_update.py.
- Euro-Prognose, Gesamtkarte: seit 01.01.2027 sechs Sparplan-ETFs ohne ATX gegen iShares Core MSCI World (EUNL.DE) und State Street SPDR MSCI ACWI IMI (SPYI.DE). Vergleich über ETF-Kurse, keine direkte Indexreihe. Identischer Startbetrag auf Basis 30.12.2026, Bruchstücke zu bereinigten Euro-Schlusskursen, gleiche Zahlungsbeträge und Termine inklusive Quartalskorrekturen. Gemeinsamer letzter Kurstag bis Ende des jüngsten gewählten Jahres. Keine Interpolation fehlender Kaufkurse.
- Separate Vergleichsreihen aus bestehendem Yahoo-Abruf. Warnung bei Ausfall, ohne die Depotaktualisierung zu blockieren. Keine Änderung der bisherigen Kursdatei oder Depotgewichte. Kein echter Abruf für Tests. Regulärer Workflow wird beim Merge durch die Änderung des Updaters ausgelöst.
- 25 Jahre: fünf Schwellen von 50.000 bis 1.000.000 Euro. Erstes Monatsende je Szenario, nominal oder in Kaufkraft 2027, Horizont Ende 2051.
- Lokale Modell- und Python-Tests mit simulierten Daten, Vorschau für 320, 390 und 1440 px. Simulation vom 30.06.2027 ausschließlich in der Vorschau. Freigabe, vollständige CI, Veröffentlichung, echte Vergleichskurse und Live-Prüfung offen.

## 31.12.2026 – ETF-Vergleich und Vermögensmeilensteine veröffentlicht

- [PR #446](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/446) nach Freigabe und erfolgreichen Tests zusammengeführt, Head d52fcef148b815afbe85494f0a77bf64c60d03ac, Merge 7ddcaa7e386f99d172cdf9c265256aa33cbe42cb. Verify site 53004978914 und 53004973384, Pressespiegel gate 53004978841 und Verify main 53006003872 erfolgreich. Rücknahme über Revert von #446 unter Erhalt der Kursdaten.
- [Automatischer Abruf](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/53006003774) erfolgreich. Der Folgecommit 8abea58a539d609aff99b911e0affffba92d06d2 änderte nur die Kursdatei. [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/53006065429) für diesen Stand erfolgreich, frühere Bereitstellungen ersetzt. Öffentliche HTML- und Kursdateien per HTTPS mit dem Repository abgeglichen. EUNL.DE und SPYI.DE mit gültigen Startkursen vom 30.12.2026.
- In Chromium mit öffentlichen HTML- und Kursdateien und lokalem Chart.js bei 320, 390 und 1440 px geprüft. Vor dem ersten gemeinsamen Schlusskurs 2027 erscheint der vorgesehene Hinweis. Echter Renditevergleich erst ab dann möglich. Positive Vergleichsfälle mit simulierten Daten geprüft. Alle fünf Basistermine nominal und bei 2 % Inflation kontrolliert, Wechsel auf 2,5 % erfolgreich. Kein physisches Gerät. [Separater Monitorlauf](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/53006003921). Nachpflege auf docs-etf-live-446.
