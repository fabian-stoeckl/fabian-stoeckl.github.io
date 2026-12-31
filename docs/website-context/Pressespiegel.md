<!-- website-area: {"name": "Pressespiegel", "paths": ["Privat/Pressespiegel/"]} -->
# Bereichsprotokoll: Pressespiegel

**Stand:** 31.12.2026

Eigenständige neue Zeitung: `Privat/Pressespiegel/`. Die vertraute klassische V3-Oberfläche wird bewusst als Grundlage kopiert: Papierfarben, Typografie, die Tabs „Heute wichtig“/„Vertiefungen“, Bewertungen und Schnellgründe, stets offenes Freitextfeedback mit Formulierungsvorschlägen, eigene Präferenzseite.

## Entscheidungen
- Die neue Engine besteht aus einem qualitätsorientierten, im privaten Repository wachsenden Interessenbeschreibungstext und anschließender langer, journalistisch eigenständiger Recherche. Der Text ist das zentrale Gedächtnis, keine numerischen Gewichte.
- Aus nicht begründeten positiven und negativen Klicks vorsichtige, reversible Musterhypothesen bilden, gegen positive Gegenbeispiele halten und in späteren Ausgaben prüfen; Einzelablehnung nicht als ganze Themenablehnung deuten.
- Identität, Originaltitel, Datum, Zeitbezug und jede Tatsachenaussage aus tatsächlich gesichtetem Titel/Vorspann/Text belegen. Redaktionsbelege privat, keine erdachten Inhalte. Nachrichtenwert und individuelle Passung trennen.
- Keine technischen Artikel-Linktests, Paywall-Abwertung, Markenboni, künstliche Platzquoten, erneuten Doppeleintrag historischer Ratings oder Scheinsicherheit.
- Neuer privater Ordner `morgenzeitung-neu/`, neuer Issue-Marker, bereits vorhandene alte Versionsarchive bleiben erhalten. Die alte Ausgabe 28.10. wird nur als `preview:true` übernommen; sie wurde nicht mit der neuen Engine recherchiert.
- Vertraute Kachel „Website ändern“ und ETF vollständig erhalten. Nur die Zeitungskachel führt zur neuen Seite.

## Ergänzungen 29.10.2026 – journalistisches Qualitätsaudit
- Mehrfachberichte nicht nach Wortähnlichkeit löschen, sondern bei gemeinsamen Ereignissen mit `event_key` gruppieren und einen anderen Erkenntnisbeitrag ggf. durch `distinct_contribution` begründen; informierende CLI-Meldungen statt harter Inhaltsblockade.
- **Heute wichtig:** Neuigkeiten seit der letzten nachweislich erfolgreichen Veröffentlichung einer echten Ausgabe, mit kurzer Überschneidung, Nachholung ausgefallener Tage und abschließendem Nachrichten-Check. Importierte Vorschauen und Tests sind kein Ausgangsdatum. **Vertiefungen:** ausdrücklich keine starre Altersgrenze; auch vor einer Woche oder länger veröffentlichte, bisher übersehene Originalanalysen bei erheblichem Erkenntniswert aufnehmen. Ereignis-, Veröffentlichungs-, Änderungs- und Publikationszeitpunkt auseinanderhalten.
- Pro Aussage tatsächlich sichtbares Originalmaterial, Quellenrolle und Ungewissheit privat dokumentieren. Bei Paywalls strikte Trennung zwischen dem ausgewählten, nur teilweise lesbaren Original und Kontext aus anderen Quellen. Optional `related_article` für klar gesonderte weiterführende Lektüre.
- Ganze Ausgabe nach Nachrichtenwert, österreichischen Themen, Genre-/Perspektivenvielfalt, Mehrwert und echtem Zuckerl durchdenken; keine Quoten, Score-Engine oder individuellen Artikel-Linktests.
- Bestehende eine Morgenautomation früher starten, aber Ziel 07:45 Europe/Vienna behalten. ETF und andere Leseroberflächen bleiben unangetastet.

## Ergänzungen 29.10.2026 – Lernen, redaktioneller Gedächtnisstand und Codepflege
- Allgemeine vorgefertigte Textantworten in beiden Feedbackfeldern werden als `comment_suggestions` getrennt von unabhängig getipptem Text im bestehenden privaten Feedback-Issue gekennzeichnet. Keine retroaktive falsche Kennzeichnung alter Antworten, Herkunft beim Ändern/Ausgabenwechsel/Anhängen erhalten.
- „Heute wichtig“-Urteile nicht als Urteil über objektiven Nachrichtenwert deuten; persönliche Passung vor allem in „Vertiefungen“ lernen. Unerwünschte Filterblasen und Selbstbestätigung durch vorgeschlagene Formulierungen vermeiden.
- Pro echter Ausgabe privat wenige belegte Kernaussagen unter `## Tatsächlich vermittelt` dokumentieren und mit Folgetagen vergleichen; keine weitere Datei/Datenbank oder automatische Semantik-Löschroutine. Erste echte Ausgabe journalistisch abnehmen, nicht nur technische CI.
- Doppelte Regressionserwartungen vereinfachen, Berechtigungen und Verhalten alter Ausgaben erhalten; ETF/alte Zeitungen nicht ändern.

## Ergänzungen 29.10.2026 – Vereinfachung, Praxisabnahme und Korrekturen
- Ausführliche Dopplungen über drei Prompts beseitigt: `INTERESSEN.md` ist allein für das Lernen und `RECHERCHE.md` allein für Auswahl, Belege, Korrekturen und Veröffentlichung zuständig. `README.md` erklärt kurz die Schnittstellen; die einzige tägliche Automation orchestriert und verweist auf die aktuelle Hauptbranch-Version.
- Statt bloß erster echter Ausgabe: **erste drei** tatsächlich veröffentlichte `preview:false`-Ausgaben anhand überprüfbarer Beispiele journalistisch abnehmen (übersehene wesentliche Meldungen und bessere Alternativen, Quellenvielfalt, Erkenntniswert, Paywall-Neutralität, Belegtreue, Dopplungen), dritte Ausgabe mit kurzer Musterbilanz. Kein synthetisches Nutzerfeedback, keine weitere Automation oder Score-Tabelle.
- Korrigierte falsche Artikelzusammenfassungen erhalten öffentlich `correction` (`corrected_at`, `previous_summary`, `note`, `source_url`) und eine sichtbare Berichtigung beim **gleichen Artikel**. Ursprüngliche Artikel-ID, URL, Rubrik, Datum und bestehende private Bewertungen bleiben erhalten. Im privaten Tagesdossier Falschaussagen ausdrücklich berichtigen; bei Feedback vor der Korrektur den damaligen sichtbaren Stand berücksichtigen bzw. Unsicherheit markieren.
- Schema-/Browser-/Regressionstests für Berichtigungen; keine Änderungen am ETF oder am alten Zeitungsarchiv.

## Ergänzung 29.10.2026 – Schlankes Monitoring des Lernerfolgs
- Unter `Meine Präferenzen` eigener Bereich „Wie gut lernt meine Morgenzeitung?“ mit privatem, über das bestehende GitHub-Contents-Recht gelesenem Klartext aus `morgenzeitung-neu/lernmonitoring.md`. Keine eigenen Ratings, Analytics-Tracker oder öffentliche Profile.
- `INTERESSEN.md` ist alleinige fachliche Quelle für die qualitative Lernprüfung: erste Ausgangsbilanz nach drei echten Veröffentlichungen; danach ungefähr alle 14 Tage und nach etwa zwei Monaten eine längere Rückschau im schon bestehenden Tageslauf. Klare Trennung von redaktioneller Drei-Ausgaben-Abnahme.
- Zu jeder Behauptung über Lernen gehören ursprünglich beobachtetes echtes Feedback, mögliche alternative Erklärung, konkrete Auswahländerung, spätere unabhängige echte Artikelreaktion samt Gegenbeispielen. Unbewertet neutral; Vorlagenklicks/alte Issue-Versionen nicht als zusätzlichen Beweis zählen. Ohne genügend Reaktionen „noch nicht beurteilbar“ statt erfundener positiver Trend.
- Private Initialdatei beginnt ohne erfundene Hypothesen oder Erfolge; klares UI für fehlenden GitHub-Zugang und 404-Fallback. Keine neue Automation, unveränderte ETF- und V3-Teile.

## Offen
- Erste drei tatsächlich neu recherchierte und veröffentlichte Ausgaben, mit dokumentierter journalistischer Praxisabnahme und Musterbilanz nach der dritten.
- Späteren realen Lernerfolg an Artikelfeedback beurteilen, nicht an einer Änderung des Beschreibungstextes oder grüner CI.

## Ergänzung 02.11.2026 – Rubrik Blogs
- Dritter Reiter **Blogs** ohne Bewertungssystem. Zeigt Blogname und jeweils fünf letzte direkte Beitragslinks mit Datum und kurzer Beschreibung. Bestehende Tagesausgaben, Nachrichten, Vertiefungen und privates Feedback unberührt.
- Erster Blog **Noah Smith · Noahpinion**, `https://www.noahpinion.blog/feed`; Gastbeiträge anderer Autoren ausdrücklich mitzählen; Autor je Beitrag nennen, soweit im Feed angegeben. Entscheidend sind die fünf neuesten Posts des gesamten Blogs, nicht nur Noah Smiths eigene Texte.
- Unabhängige GitHub-Actions-Aktualisierung alle drei Stunden: `scripts/sync_blogs.py` prüft den RSS-Feed und schreibt nur auf den separaten Datenbranch `blogs-live`; keine direkten automatischen Änderungen an `main`, keine weitere ChatGPT-Automation. Reader lädt aktuelle Daten von GitHub Raw und fällt bei Fehlern auf die im Hauptbranch gespeicherte Startliste zurück. Feedtext nicht als redaktionell geprüfte Synthese behandeln.

## Korrektur 02.11.2026 – Gastbeiträge zählen mit
- Nutzer hinterfragte die ohne Auftrag vorgenommene Eingrenzung auf persönlich von Noah Smith verfasste Beiträge. Für **Noahpinion** gelten fortan die letzten fünf Artikel des ganzen Blogs inklusive Gastbeiträgen. Das Feed-Skript filtert nicht nach Autor; Autorzeile im Reader bei vorhandenen RSS-Angaben.

## Ergänzung 02.11.2026 – Ältere Blogbeiträge aufklappen
- Die fünf neuesten Blogbeiträge sind zuerst sichtbar. „Weitere 10 Beiträge anzeigen“ erweitert die **gleiche** Liste pro Klick um zehn (letzter Schritt ggf. weniger); nach Ende der gespeicherten Liste verschwindet der Button. Erweiterten Zustand beim Rubrikwechsel erhalten; **keine Bewertungen**.
- Die bestehende RSS-Automation speichert künftig alle derzeit im RSS angebotenen Beiträge und führt sie mit den bereits gespeicherten älteren Feed-Beiträgen zusammen. Dadurch gehen Beiträge beim Herausfallen aus dem RSS-Zeitfenster nicht wieder verloren. Keine Behauptung, das vollständige historische Blogarchiv vor dem ersten Feedabruf rückwirkend zu besitzen. Die Startliste im Hauptbranch bleibt Notfall-Fallback, nicht ein vorgeblich vollständiges Archiv.

## 02.11.2026 – Öffentlicher Name und neue Adresse
- Die **aktuelle** Zeitung heißt jetzt **Pressespiegel**, auch Kachel, URL, Masthead, Präferenzseite, Links, 404-Seite und RSS-Liste. Ziel `Privat/Pressespiegel/`. Der vorangegangene Stand dieser aktuellen Zeitung unter `Privat/Morgenzeitung-Neu/` bleibt als weiterleitende Adresse erhalten.
- Die früher eigenständige historische Pressespiegel-Variante wurde als `Privat/Pressespiegel-Archiv/` mit Code, Ausgabe und Styles gesichert.
- Das bestehende private Feedback-Repository verwendet weiterhin `morgenzeitung-neu/` und den Marker `MORGENZEITUNG_NEU_FEEDBACK_V1`, damit bestehende Ratings/Präferenzen erhalten bleiben. Neue Feedbacktitel heißen `[Pressespiegel] Feedback`, ältere Titel werden weiter gelesen. Testnamen und redaktionelle Dateipfade bleiben aus technischen Kontinuitätsgründen erhalten.
- Der tägliche Lauf verwendet nur noch die neue öffentliche Adresse; keine zweite Automation. Der RSS-Datenbranch schreibt ebenfalls auf das neue Ziel.

## Bereinigung 02.11.2026 – Ein einziger Pressespiegel, kein Redirect
- Die bisherigen öffentlichen Vorgänger-Verzeichnisse `Privat/Morgenzeitung-Neu/`, `Privat/Persoenliche-Zeitung/`, `Privat/Pressespiegel-Archiv/` sind **entfernt**, da laut Nutzer keine extern verschickten Links weitergeleitet werden müssen. `/Privat/Pressespiegel/` ist die **einzige** Zeitungsadresse.
- Eigenständige historische Datensätze vom 27./28. Oktober unverändert als Original-JSON in `Privat/Pressespiegel/data/historisch/` übernommen, mit Manifest `index.json`; keine vorhandenen Tagesausgaben/IDs geändert oder überschrieben. Gleiche Datumswerte bleiben als **getrennte** Datenquellen erhalten. Nicht mit `data/index.json` mischen oder als echte neu recherchierte Presseausgaben zählen.
- Doppelte Dateikopien und ungenutzte alte Benutzeroberflächen, Regeln und alte CI-Tests entfernt. Die bestehende **aktive** Engine `services/morgenzeitung-neu/` und **private** `morgenzeitung-neu/` Feedbackdaten, Marker und Ratings bleiben absichtlich unverändert; nicht mit alten V3-Bewertungen vermischen. Historischer Quellcode über die Git-Historie auffindbar.
- Im Blogs-Reiter entfällt der beschreibende Text „Wirtschaft, Technologie und Gesellschaft · aktuelle und ältere Beiträge, auch Gastbeiträge.“; Überschrift und einzelne Links bleiben.

## Entscheidung 02.11.2026 – Unbenutzte Archivdateien entfernen
- Auf ausdrücklichen Wunsch wurden die acht Dateien unter `Privat/Pressespiegel/data/historisch/` (vier alte Ausgaben und die damaligen Quellen-/Verzeichnismetadaten) wieder aus der veröffentlichten Website entfernt. Es erfolgt **keine** Verschmelzung dieser alten Daten mit dem aktuellen Ausgabenindex. Der frühere Dateistand bleibt im Git-Verlauf des Repositorys rekonstruierbar (vor dem Entfernen: Commit `b18011ea61b8c2f2f30e9265e3c1c491f2b0919d`).
- Die sechs gültig indexierten aktuellen Ausgabedateien einschließlich der ausdrücklich als `preview:true` markierten Startausgabe vom 28.10.2026 sowie die laufende RSS-/Feedbacktechnik bleiben unverändert. Es gibt nur eine aktive Zeitung: `Privat/Pressespiegel/`.


## Abschlussbereinigung 02.11.2026 – nur aktuelle Ausgaben
- Die importierte `preview:true`-Vorschau vom 28.10.2026 ist auf Nutzerwunsch gelöscht und aus dem Ausgabenindex entfernt. Die fünf echten Ausgaben vom 29.10. bis 02.11.2026 bleiben unverändert; private Feedback-Issues wurden nicht angefasst.
- Veraltete sichtbare Oberflächenbeschriftungen ersetzt; die Reader-Konfiguration enthält nur noch den verwendeten `mode: github`. Frühere Abschnitte bleiben als Entscheidungshistorie, nicht als aktiver Datenstand.
- Nicht mehr benutzte private Test- und Vorgängerdateien können getrennt bereinigt werden; das operative Feedbackverzeichnis `morgenzeitung-neu/` mit den darin tatsächlich genutzten Daten bleibt bestehen.

## 06.11.2026 – Phase 1 nach kontrolliertem Rollback: Blog-Design
- Kreisrunder, per SVG mittig gesetzter X-Löschbutton bei jedem Blogbeitrag (auch Tastatur-/Screenreader-Beschriftung).
- Entfernte Blogbeiträge verschwinden ausschließlich aus der lokalen Blogliste. Ein eigenständiger Dialog „Gelöschte Beiträge“ zeigt alle entfernten Artikel und erlaubt die einzelne Wiederherstellung an der ursprünglichen Feed-Position, ohne die aufgeklappte Liste zurückzusetzen.
- Löschzustand wird ausschließlich im Browser-localStorage `pressespiegel:deleted-blog-posts:v1` gespeichert; keine Änderung des RSS-Feeds, des privaten Feedbacksystems oder der journalistischen Artikelauswahl. Auf einem anderen Gerät sind lokale Löschungen nicht synchronisiert.
- Fünf sichtbare Einträge initial und +10 sichtbare pro Klick, selbst wenn dazwischen Beiträge entfernt wurden. Tests auf 390px/1440px, Tastaturzugänglichkeit der nativen Dialog-Steuerelemente, SVG-Zentrierung, Rücksortierung, Reload- und Tab-Persistenz.

- Kompatibilität mit dem vor dem Rollback verwendeten localStorage-Schlüssel `pressespiegel-hidden-blog-posts-v1`: alte ausgeblendete URL-Pfade werden beim ersten Öffnen einmalig übernommen und bleiben auch nach Wiederherstellung dauerhaft entsperrt. Für aktuell nicht mehr im RSS enthaltene Beiträge bleibt ein wiederherstellbarer Archiveintrag mit Pfad-Referenz bestehen.

## 06.11.2026 – Ausfalltoleranz bei Quellenzugriffen
- Ausdrückliche Nutzerentscheidung: einzelne nicht erreichbare Originalartikel dürfen keinen sofortigen Abbruch der gesamten Zeitung auslösen. Zunächst erneut versuchen, Original über kanonische Verlagsseite/Feed/Suche identifizieren, getrennte verifizierbare Kontextquellen prüfen, Zugriffstiefe ehrlich begrenzen, Kandidat gegebenenfalls ersetzen und mit der restlichen Recherche/Publikation fortfahren.
- Bei GitHub-/CI-/Netzfehlern kontrollierte Wiederholungen mit Zustandsprüfung; kein Umgehen fehlgeschlagener Tests und keine Scheinveröffentlichung. Bestehende valide Ausgabe, echtes Feedback und Artikel-IDs bleiben geschützt.

## 06.11.2026 – Phase 2: Belegbasierte Blog-Zusammenfassungen
- 100–150 Wörter in Originalsprache EN/DE (andere DE), nur nach Sichtung des zugänglichen Originaltexts. Kein API-Zwang, kein künstliches Verlängern von RSS-Auszügen.
- Nach erfolgreicher Zeitungsveröffentlichung darf die bestehende Redaktion bis zu fünf noch nicht bearbeitete Blogbeiträge (inklusive Gastautoren) sorgfältig lesen und zusammenfassen. Bei Zugriffsproblemen neue Zugriffe/alternativen Nachweis und dann nächsten Kandidaten bearbeiten; keinen gesamten Produktionslauf abbrechen.
- Ausschließlich Datenbranch `blogs-live` mit Feldern `summary_text`, `summary_source`, `summary_access`, `summary_language`, `summary_evidence_url`, `summary_generated_at` ergänzen; bestehender RSS-Updater erhält geprüfte Texte und archivierte Posts.
- Leser zeigt geprüfte Zusammenfassung und RSS-Auszug getrennt an. Löschliste, Rückholfenster, Zeitung, echtes Feedback und andere Website-Bereiche unverändert.

## 06.11.2026 – Phase 3: nicht-destruktives redaktionelles Nachrichten-Clustering
- Nachrichten nach konkretem Ereignis/Verfahrensstand statt Verlag/Schlagwort vergleichen. Gemeinsamer geprüfter `event_key` und bei zweitem eigenständigen Beitrag `distinct_contribution` begründen perspektivenreiche Berichterstattung.
- Verbindlicher read-only Pre-PR-Check `python3 scripts/morgenzeitung_neu.py cluster-review --date YYYY-MM-DD`: explizite Cluster über beide Rubriken, vorsichtige Hinweise auf gemeinsame Titel-/Beschreibungsterme, wiederholte URLs der letzten drei echten Ausgaben. Ergebnisse sind nur Anlass zu Originalquellenprüfung, **keine** automatische Artikelentfernung und kein neues Publication-Gate.
- Redaktion dokumentiert die wesentlichen Grenzfälle im bestehenden privaten Tagesdossier. Keine Quellenquoten, keine Filterblase, keine Verdrängung von Gegenpositionen; unterschiedliche reale Ereignisse bleiben getrennt. Alte Ausgaben/IDs werden nicht rückwirkend umgeschrieben.

## 06.11.2026 – Phase 4: Quellenvielfalt und Anti-Filterblase
- Read-only `python3 scripts/morgenzeitung_neu.py diversity-review --date YYYY-MM-DD --previous-days 3` liefert Quellenhäufungen getrennt nach Heute wichtig/Vertiefungen, Region und Artikelart, optional Rückblick echte Ausgaben. KEINE automatischen Löschungen, Ranglisten, Verlagsquoten oder Veröffentlichungs-Blockaden.
- Auffälligkeiten journalistisch anhand eigenständiger Originalalternativen und Quellentiefe prüfen, Syndikationskopien nicht als verschiedene unabhängige Medien werten. Im privaten Dossier maximal ein paar echte geprüfte Grenzfälle dokumentieren, keine erfundenen Alternativen.
- Lernen: Negative Bewertung ist nur Artikelurteil, nicht pauschaler Themenausschluss; Vorlagenklicks sind keine freie Meinung. Bewusst auch profilunabhängige Suchrunde und substanzielle Gegenargumente/ungewohnte hochwertige Themen bewahren. Der UI-Bereich Neues und Gegenpositionsboxen werden in getrennten späteren Schritten umgesetzt.

## 06.11.2026 – Phase 5: „Neues“ (ungewöhnliche interessennahe Perspektiven)
- Eigener kleiner Abschlussbereich innerhalb des bestehenden „Vertiefungen“-Tabs, nur bei 1–2 tatsächlich belegten originellen Originalstücken; ungewöhnliche, fundierte Sichtwinkel **mit Anschluss an echte Interessen**, keine fachfremden Zufallsthemen und keine automatische Quote.
- Daten: optionale `articles[].new_perspective` (35–400 Zeichen, konkrete Begründung), maximal zweimal, nie mit `treat:true`, kein zusätzlicher Artikel und keine zusätzliche Rating-Stimme. Im Reader am Ende nach allen anderen Vertiefungen, aber vor dem gemeinsamen Speichern; identische Artikel-ID und Feedback-Kategorie „Vertiefungen“.
- `new_sources` („Neue Quellen entdeckt“) bezeichnet nur getestete Medienquellen und ist nicht „Neues“. Keine Änderung an historischer Ausgabe, Blogs, Profil oder Feedback; echte Kandidatenredaktion und Dokumentation privat. Phase 6 Gegenpositionen und Phase 7 adaptive Feedbackvorschläge weiterhin separat.\n
## 07.11.2026 – Gegenposition als eigenständiger Originalartikel (Nachbesserung Phase 6)
- Anstelle langer KI-verfasster Absätze „Worauf sie antwortet / Argument / Beleg“ **immer einen tatsächlich erschienenen eigenständigen Gegenartikel** recherchieren: andere konkrete Schlussfolgerung zur Hauptthese, anklickbarer authentischer Titel, Medium, Veröffentlichungsdatum, sehr kurze Zusammenfassung in der Originalsprache. Ältere Originalbeiträge ausdrücklich erlaubt, wenn sachlich weiterhin relevant.
- Datenformat: `counterposition: {title,source,published_at,summary,url,evidence_level,kind?}`; höchstens zwei, nur beim Meinungs-/Analyse-Hauptartikel, HTTPS-Originalbeleg verschieden von allen regulären Artikeln. `summary` 50–420 Zeichen, kein selbst synthetisierter „Gegenbeweis“-Absatz; Recherche-, Interessen- und Evidenzbelege privat dokumentieren.
- Artikel-Vorschau unmittelbar vor dessen bestehender **einziger** Hauptartikel-Bewertung; keine neue ID, keine Doppelbewertung, kein Quellen-/Politikquotenzwang. Aktualisierte Ausgabe 06.11.2026: skeptische Kolumne der Presse mit tatsächlichem älteren Gegentext des Momentum Instituts (03.11.2026), dessen 9,2-Mrd.-Euro-Szenario ausdrücklich keine gesicherte Prognose ist.

## 06.11.2026 – Phase 7: adaptiv lernende, provenancegeschützte Feedbackvorschläge
- Bestehende feste Gründe und offene Felder bleiben. Nach GitHub-Anmeldung liefert die PRIVATE Datei morgenzeitung-neu/begruendungsvorschlaege.json Version 1 optional general_suggestions (max. 5) für beide allgemeinen Freitextfelder, zusätzlich zu suggestions (max. 5) für individuelle Artikelbegründungen. Alte private Datei ohne Zusatzfeld ist kompatibel, keine Anmeldung/403/404 lässt freie Eingaben und feste Vorlagen unverändert.
- Nur unabhängig in echtem Freitext geäußerte, auf mindestens zwei verschiedenen Ausgabe-Feedbackdaten wiederkehrende Wünsche dürfen eine vorsichtige redaktionelle Aktualisierung im PRIVATEN Repo begründen. Bereits vorgeschlagene und angeklickte Texte, triviale Abänderungen, reason_codes, alte Issue-Edits und synthetische Tests zählen niemals als neue autonome Stimmen. Bei unzureichender Beleglage: keine neuen Vorschläge erfinden. Frei geschriebene Sätze und angeklickte Vorlagen werden getrennt übermittelt; nach Bearbeitung nur exakte übernommene Zeilen als Klick kennzeichnen.
- scripts/feedback_suggestions_review.py liefert nur hinweisende, nicht-destruktive Kandidaten aus einem temporär privat gehaltenen Issue-Export und veröffentlicht keinerlei personenbezogene Daten. Keine Änderung der drei Artikelbewertungen, früherer Ausgaben, Nutzerkommentare, Blog-Filter oder der anderen Websitebereiche. Code → Tests → Merge → E2E-Test und Abnahme einzeln dokumentieren.

## 04.12.2026 – Browserprüfungen unabhängig von der Tagesausgabe
- Entwurf: Website-CI auf Ubuntu 24.04 festlegen, solange Playwright 1.55.1 verwendet wird. Im Pressespiegel-Browsertest „Neues“ mit festen Testartikeln abdecken: zwei ausgewählte Beiträge und ein eigener kurzer Negativfall ohne Auswahl. Keine Änderung an Live-Ausgaben, Datenschema, Leseroberfläche, Feedback oder ETF-Daten.
- Ausgangsstand und Rücknahmebasis: `029604ee01ea927261df6b868f21ae20ed9d9a7d`. Browser-CI auf Mobil/ Desktop und die übrigen Publikationsprüfungen werden im PR abgewartet. Der wiederholte frühe Ausstieg der Tagesautomation vor dem Publikationsversuch ist getrennt zu prüfen.

### Abnahme der internen Testkorrekturen am 04.12.2026
- PR [#369](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/369) mit freigegebener interner Testpflege gemergt (`54cb62c12783b424a64af8b21204331e2a45a46e`). Im PR waren der [Publikationstest](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/47341486502), der [Pressespiegel-Browsertest](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/47341486326) und die [allgemeine Website-CI](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/47341486445) erfolgreich. Lokale Laufprüfung bei 390 und 1440 px einschließlich Feedback mit simuliertem GitHub-Ziel bestanden.
- Beide Browser-Workflows auf `main` und [Pages](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/47341782339) erfolgreich. HTTPS-Ausgabenindex nach Merge gelesen: weiterhin 23.11.2026 als neueste veröffentlichte Ausgabe. Der Nachweis bestätigt nicht die morgendliche Automation. Kein öffentlicher Inhalt geändert; Veröffentlichung der neuen Ausgabe und Prüfung des nächsten produktiven Automationslaufs separat offen.

## 13.12.2026 – Tagesausgabe und Kontrolle des Morgenlaufs
- Die wiederholten Frühabbrüche endeten vor der Veröffentlichung, meist vor der Originalrecherche. Bei den ausgewerteten Kurzläufen wurde kein Technikfehler aus dem Website-Build erfasst; die genaue Ursache des vorzeitigen Endes ist nicht belegt.
- Vorbereitet: kompakte Sonntagsausgabe vom 13.12. mit vier Meldungen und zwei Vertiefungen; Originalbelege separat privat gesichert. Nur die Tagesdatei und der Index ändern den ausgelieferten Inhalt. Historische Ausgaben, Leserfeedback, Blogs und ETF unverändert.
- Auswahl, Quellen-/Ereignisabgleich, Python-/JS- und Kontextprüfungen lokal erfolgreich. Pflicht-CI, Merge, Pages und öffentlicher Readback separat abzuwarten. Basis für Rücknahme: der Hauptbranch vor diesem Ausgabe-PR.
- Der bisherige früh abbrechende Auftrag bleibt pausiert. Der Ersatz startet mit Originalrecherche und speichert einen privaten, wiederaufnehmbaren Stand; der Ausgang des ersten geplanten Morgenlaufs ist separat zu verifizieren.

## 22.12.2026 – Gesamtfeedback ohne Vorschläge
- Entwurf auf `pressespiegel/gesamtfeedback-20261222`, Basis und Rücknahmestand `8c59ade5bc483b4e4c944eba666c053c850dfbc3`. PR und Commit über die Branch-Historie.
- In index.html und feedback-suggestions.js entfallen feste und personalisierte Vorlagen nur beim gemeinsamen Gesamtfeedback von „Heute wichtig“ und „Vertiefungen“. Neutraler Platzhalter. Artikelgründe, Präferenzseite und vorhandene Rückmeldungen bleiben erhalten.
- tests/morgenzeitung-neu-browser.cjs prüft beide Tabs, freie Eingabe und die getrennte Kennzeichnung auf der Präferenzseite. Lokaler Feedbacktest bestanden. Lokales Chromium fehlt. Vorschau, Freigabe, CI, Veröffentlichung und Liveprüfung offen.

### Abschluss 22.12.2026
- [PR #409](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/409) nach Freigabe der mobilen Vorschau (6f7172e) und drei erfolgreichen PR-Prüfungen einschließlich Mobil- und Desktoptests mit simuliertem Feedback zusammengeführt. Commit `317f46042664c7a2e811ac6fbc2e051ef69d8985`, [Pages erfolgreich](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51177515026).
- Live im Browser ohne Anmeldung geprüft. In beiden Rubriken folgt auf die Frage direkt das Freitextfeld mit Speicherbutton. „Schon bekannt“ bleibt bei allen 20 Meldungen und 10 Vertiefungen vorhanden. Kein echtes Feedback übermittelt. Keine offenen Schritte für diese Änderung.

## 22.12.2026 – Navigation ohne Blogs
- Entwurf auf `pressespiegel/zwei-reiter-20261222`, Basis `b2f97aca9d9a4586d85e3de77fe19a6bb1f11ae2`. Der Reader zeigt nur „Heute wichtig“ und „Vertiefungen“. Blogliste, Dialog und Feedabruf im Reader entfallen. RSS-Synchronisierung, gespeicherte Daten und Feedback bleiben unverändert.
- index.html, app.js, style.css, Reader-Tests und DEVELOPMENT.md angepasst. Vorschau, Freigabe, CI und Liveprüfung ausstehend.

- Ergänzung zu PR #411 nach Freigabe der Navigation. Auch Blogliste, RSS-Workflow, Parser und die zugehörigen Tests entfallen. Der allgemeine Vorschautest wartete noch auf den entfernten Tab und prüft jetzt Vertiefungen. Die separate Datenkopie auf blogs-live wird nach Abschaltung der Synchronisierung entfernt. Bestehende Tagesausgaben bleiben unverändert.

### Abschluss der Blog-Entfernung am 22.12.2026
- [PR #411](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/411), mobile Navigationsvorschau freigegeben. Alle drei Prüfungen für de53af5 bestanden. Merge `5f3775477d488115e252a86a4d537fc2dd175b27`, [Pages erfolgreich](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51180549418).
- Live geprüft. Nur „Heute wichtig“ und „Vertiefungen“ sichtbar, Wechsel und Gesamtfeedback in beiden Ansichten geprüft. RSS-Workflow entfernt, blogs.json auf main und blogs-live (Stand `b24c22a00a0d7e3f5159a105b41c12adb49c77d0`) nicht mehr vorhanden. Git-Historie unverändert. Keine offenen Schritte für diese Änderung.

## 22.12.2026 – Feedback speichern
- Entwurf auf `pressespiegel/feedback-speichern-20261222`, Basis `a187a31f88aa2b5e2a138c34d58c71011a138f07`. In app.js und index.html verwenden beide Rubriken und das Gesamtfeedback denselben Formularversand. Alle drei Buttons heißen „Feedback speichern“. Gleichzeitige Doppelübermittlung wird gesperrt. Die getrennte Präferenzseite (praeferenzen.html) nutzt dieselbe Beschriftung und ergänzt weiterhin den Kommentar zur neuesten Ausgabe.
- tests/morgenzeitung-neu-browser.cjs prüft alle Speicherpositionen mit beiden Rubriken und Gesamtfeedback in einem simulierten Issue. CI, Freigabe und Liveprüfung ausstehend.

### Abschluss der Speicherbuttons am 22.12.2026
- [PR #413](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/413) mit freigegebener Mobilvorschau und drei erfolgreichen Prüfungen für 2c847af zusammengeführt. Commit `647c225c4d6f3fe4a7cb7edb65a097f1925139a1`, [Pages erfolgreich](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/actions/runs/51186716926).
- Live geprüft. In beiden Reitern senden der Abschnittsbutton und der Button beim Gesamtfeedback dasselbe Formular feedback-form ab. Die Beschriftung „Feedback speichern“ stimmt auch auf der separaten Präferenzseite. Der gemeinsame Speichervorgang wurde mit simuliertem GitHub-Ziel bei 390 und 1440 Pixeln getestet. Keine echten Rückmeldungen übermittelt. Keine offenen Schritte für diese Änderung.

## 25.12.2026 – Handelsblatt-Kolumnen in den Vertiefungen

- Entwurf auf `pressespiegel/handelsblatt-kolumnen-20261225`, Basis für Rücknahme `e7d86d67e44e6dec236c3dbaddeec3e53884756c`. Beauftragt ist die feste Prüfung von Lars Felds „Ordnungsruf“ und Bert Rürups „Der Chefökonom“ bei jeder Recherche. Neue Folgen grundsätzlich einmal in die nächste Ausgabe aufnehmen und die Prüfung privat festhalten.
- Nur `services/morgenzeitung-neu/RECHERCHE.md` und dieses Protokoll ändern sich. Keine Änderung an Leseransicht, Feedback, Ausgaben oder Zeitplan. Interne Regel direkt beauftragt, keine sichtbare Vorschau erforderlich. PR-Prüfungen und Merge stehen aus. Erste redaktionelle Anwendung ab dem nächsten Lauf nach Merge.

### Abschluss der Recherchevorgabe am 25.12.2026

- [PR #420](https://github.com/fabian-stoeckl/fabian-stoeckl.github.io/pull/420) nach erfolgreichen Prüfungen des Commits `ecea58b8b2e0b7705ae05216dfdc68f31ffde823` zusammengeführt. Website-Build, Kontextprüfung, redaktionelle Tests, Feedback- und Browsertests sowie Publikationsprüfung erfolgreich.
- Prompt und Protokoll auf `main` bei `7264120723c425b2da859b1b477260de8ecbf963` vollständig mit dem geprüften Stand verglichen. Damit ist die Regel für die nächste Recherche verfügbar. Beide Dateien sind vom Pages-Build ausgeschlossen. Keine Änderung der Live-Ansicht und keine separate Freigabe nötig. Die tatsächliche Auswahl lässt sich erst nach der nächsten Recherche im privaten Dossier beurteilen. Abschluss-PR und Prüfungen dieser Nachpflege siehe GitHub-PR-Metadaten.

## 31.12.2026 – Handelsblatt-Kolumnen zuerst

- Entwurf auf `pressespiegel/kolumnen-20261231`, Rücknahmebasis `94b345af552ad14ca3992cd7f4e288c8dedbb890`. Bestätigte Folgen von „Lars Felds Ordnungsruf“ und „Der Chefökonom“ stehen am Anfang der Vertiefungen mit unterstrichenem Reihennamen. Keine leeren Plätze, keine Hochstufung bloßer Erwähnungen.
- app.js, style.css und index.html im Pressespiegel sowie services/morgenzeitung-neu/RECHERCHE.md. Quellenfeld für künftige Ausgaben und Original-URLs für vorhandene Folgen. Keine Ausgabedateien oder Bewertungs-IDs geändert.
- Lokaler Browsertest 390/1280 px mit 26., 27., 30. und 31.12. (Reihenfolge, Links, IDs, Überlauf). Vorschau als HTML-Auszug vom 26./27.12. Freigabe, vollständige CI, Veröffentlichung und Live-Prüfung offen.

### Abschluss der Kolumnenanzeige am 31.12.2026

- HTML-Vorschau freigegeben. PR #448 mit geprüftem Stand `20cf7c1f0bc346f839e64adffd8f12f07edb78e9` nach erfolgreichen PR-Prüfungen zusammengeführt. GitHub Pages hat `ab0dd25e0d0a772db62d03d52a8d9f21300d5f5e` veröffentlicht (Lauf 53022486752).
- HTTPS-Abruf von HTML, CSS und App mit dem getesteten Stand abgeglichen. Der direkte Chromium-Abruf lieferte ERR_EMPTY_RESPONSE. Die per HTTPS geladenen Produktionsdateien wurden deshalb lokal in Chromium bei 390 und 1280 px geprüft. 26.12. beide Reihen, 27.12. Rürup zuerst, 30.12. Feld zuerst, 31.12. keine Reihenmarkierung. Links, Artikel-IDs und Breiten geprüft. Die Verwendung des Quellenfelds für künftige Folgen zeigt sich erst in neuen Ausgaben.
- Nur Protokollnachtrag. Prüfungen und Merge dieses Nachtrags siehe PR-Metadaten.
