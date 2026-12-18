<!-- website-area: {"name": "Hochzeit", "paths": ["Hochzeit/", "hochzeit/"]} -->
# Bereichsprotokoll: Hochzeit

**Stand:** 18.12.2026. **Status:** Formspark veröffentlicht, Bestätigung des zweiten Empfängers offen.

## Geltungsbereich
- `Hochzeit/index.html`: öffentliche Hochzeitsstartseite und Gästerückmeldung
- `Hochzeit/danke.html`: Rückmeldungs-Bestätigung
- `Hochzeit/einladung.svg`: Originalmotiv der Einladung aus der vom Nutzer bereitgestellten PDF, ohne eigene Schriftdateien
- `Hochzeit/einladung-vektor.svg`: echte SVG-Vektorpfade aus dem ursprünglichen PDF ohne Rasterbilder; seit 22.10.2026 aktiv im Cover
- `hochzeit/index.html`: Kleinschreibungs-Weiterleitung zur zentralen Startseite
- Unabhängig von Forschungswebsite, Privat/ETF und Morgenzeitung

## Bestätigte Entscheidungen
- Einheitlicher QR-Code führt zur Startseite `https://www.fabian-stoeckl.com/Hochzeit/`; auch `/hochzeit/` ist erreichbar.
- Hochzeitsdaten laut Einladung: Fabian & Melanie, 14. August 2027, Kavalierhaus Klessheim, Salzburg, Trauung 15 Uhr.
- Die Titelseite nutzt **echte PDF-Vektorpfade** (nicht mehr das bisherige gerasterte Motiv), einschließlich Namen, Konturschrift und der zwei Ringe. Responsive und mit einem darüber platzierten RSVP-Button.
- Rückmeldung mit Namen, Teilnahme, Namenslisten: Erwachsene / Jugendliche U14 / Kinder U3. Keine vorgegebenen Beispieltexte in den Feldern.
- Rückmeldefrist: 14. Februar 2027, sichtbar im Einleitungstext.
- Essenswahl vollständig entfernt; keine dazugehörigen Hinweise auf der Seite.
- Keine Gastkonten, kein individueller QR-Code. Änderungswünsche: erneute Rückmeldung per Formular; jüngste Mail gilt, keine serverseitige automatische Zusammenführung. Kein automatisches Speichern auf dem Gerät: Änderungen erfordern erneutes Ausfüllen des Formulars.
- Statische GitHub-Pages-Seite. Seit PR #385 Versand über Formspark an die im Dashboard eingerichteten Empfänger. Die historischen FormSubmit-Einstellungen sind abgelöst.
- Kein Backend und kein GitHub Token für Gäste. Website sollte von Suchmaschinen nicht indexiert werden.
- Hochzeitsgästendaten nicht im öffentlichen GitHub-Repository ablegen.

## Offene Aufgaben
- Gastempfänger muss die Formspark-Mail bestätigen. Eingang dort noch nicht geprüft.
- Änderungen am Gästefragebogen nur nach erneuter Abstimmung; Rückmeldeschluss 14.02.2027 ist bereits sichtbar.
- Optional: geschützter Datenbestand, falls automatische geräteübergreifende Korrekturen statt aktualisierter E-Mails gewünscht werden.

## 22.10.2026: Vereinfachung auf Nutzerwunsch
- Sichtbare QR-Code-Anleitung und FormSubmit-Erklärung entfernt.
- Essenswünsche und zugehörige Hinweise entfernt; ebenso die Vortexte (Placeholder) der Eingabefelder und der Hinweis zu einem Namen pro Zeile.
- Direktes Rendering der Einladungsvorderseite statt CSS-Nachzeichnung.
- Lowercase-URL `/hochzeit/` ergänzt.

## 22.10.2026: Beide Brautleute erhalten Rückmeldungen
- Jede neue Rückmeldung soll per E-Mail gleichzeitig an Fabian (Hauptempfänger) und Melanie (CC) gehen. Technisch über FormSubmits offizielles `_cc`-Feld umgesetzt, ohne Änderung der sichtbaren Website.

## 22.10.2026: Scharfes Cover, vereinfachte Rückmeldung und CAPTCHA
- Bisherige Rastergrafik im SVG-Mantel durch Original-Vektorpfade aus der PDF ersetzt, für scharfes Zoomen.
- Sichtbaren Hinweis zu früheren E-Mails gekürzt; Danke-Seite sagt nur „an uns übermittelt“.
- FormSubmits offizielles Feld `_captcha=false` deaktiviert das bisher eingeblendete Google-reCAPTCHA; Honeypot `_honey` bleibt bestehen. FormSubmit bleibt technisch für die automatische E-Mail-Zustellung notwendig. Anbieter warnt bei deaktiviertem CAPTCHA vor möglichen Schutz-/Technikbeschränkungen.
- Alternative ohne FormSubmit würde ein separat eingerichtetes Backend (z. B. Google Apps Script mit manueller Freigabe durch Kontoinhaber) oder `mailto:` mit Versand per E-Mail-App der Gäste erfordern. Ohne verlässlich konfigurierten Versandweg nicht austauschen.

## 22.10.2026: Dankeseite – Textanpassung
- Nach erfolgreicher Rückmeldung lautet der Text jetzt „Wir freuen uns, euch zu sehen!“ statt „Wir freuen uns, von euch zu hören!“. Keine Änderung am Versand oder Spamschutz.

## 22.10.2026: Navigation nach Rückmeldung
- Der Button auf der Danke-Seite heißt „Zurück zur Hauptseite“ und führt zu `/Hochzeit/` statt direkt zum Rückmeldeformular. Versand und übrige Formularinhalte unverändert.

## 22.10.2026: Kürzere Schaltfläche
- Der Absende-Button lautet „RÜCKMELDUNG ABSCHICKEN“ statt „RÜCKMELDUNG PER E-MAIL SENDEN“. Keine Änderungen am Versand.

## 22.10.2026: Rückmeldeseite vereinfacht
- Hinweis unter Absende-Button auf „Änderungen? Ihr könnt das Formular jederzeit erneut abschicken.“ verkürzt.
- Checkbox „Meine Angaben auf diesem Gerät ... merken“ entfernt und jede Speicherung von Namen/E-Mail-Angaben in `localStorage` abgeschaltet.
- Beim ersten Öffnen der neuen Seite werden ggf. zuvor gespeicherte Formulardaten unter dem alten `localStorage`-Schlüssel gelöscht. Die bestehende Teilnahme- und Namensvalidierung bleibt aktiv, FormSubmit-Versand an Fabian und Melanie bleibt unverändert.

## 11.12.2026: Gästerückmeldung bei Laptop-Fensterhöhen
- In `Hochzeit/index.html` bleibt die Schaltfläche links am Einladungstext ausgerichtet. Ab 641 px Fensterbreite sitzt sie tiefer und erhält bei niedrigen Fenstern kompaktere vertikale Innenabstände, damit die Trauungszeit frei bleibt. Handyregeln, Linkziel und Formular bleiben unverändert.
- Branch `fix/hochzeit-rsvp-laptop`; Ausgangs- und Rücknahmebasis `ad84d49c12054bed4223025e2b6aed7032577271`. Vorher- und Nachheransicht stammen aus dem gleichen lokalen Chromium-Test. Getestet: 1440 × 900, 1366 × 650, 1280 × 600, 1024 × 500, 700 × 320, 390 × 844 und 320 × 640; kein horizontaler Überlauf, der Anker öffnet das Formular, Mobilgeometrie unverändert. Kein Formularversand im Test.
- Kontext- und Routentests lokal bestanden; Verify site (einschließlich Jekyll-Build und Browsertests) und Prepublication Gate in PR #372 erfolgreich. Die konkrete Vorschau wurde vor der Veröffentlichung freigegeben. GitHub Pages meldet die Bereitstellung des Merge-Commits `f4c87678ac0777da924279324f9333cb2a88f2e2` als erfolgreich. Live-HTML und SVG per HTTPS abgerufen und mit den geprüften Dateien verglichen; Chromium-Test mit den ausgelieferten Dateien in allen sieben Ansichten bestanden. Kein Produktiv-Formularversand.

## 11.12.2026: Anzeigen zur Personenzahl entfernt
- Die drei sichtbaren Personenzähler entfallen auf der Gästerückmeldung. Die Namensfelder und deren Zuordnung nach Altersgruppen, die Teilnahmeauswahl sowie die Prüfung, ob bei einer Zusage mindestens ein Name vorliegt, bleiben unverändert. Kein Eingriff in den Versand.
- Branch `fix/hochzeit-ohne-personenzaehler`; Rücknahmebasis `61c9a85205006a1a463ee9dfd5eac3263d288fb3`. Chromium-Vorschau bei Laptop- und Handybreite geprüft: leere Zusage wird abgewiesen, Zusage mit Name und Absage werden angenommen, kein echter Versand. Vorschau freigegeben; Verify site (einschließlich Build) und Prepublication Gate in PR #374 erfolgreich. GitHub Pages hat `4e056801cb64e43ab1fea6cfd2034fbe3c875981` erfolgreich bereitgestellt. Ausgeliefertes HTML per HTTPS mit dem geprüften Stand verglichen; Chromium-Test mit dem Live-HTML am Laptop und am Handy bestanden, ohne Test-Rückmeldung zu verschicken.

## 18.12.2026: Formspark für Gästerückmeldungen (Entwurf)
- PR #385, Branch fix/hochzeit-versand-timeout, Rücknahmebasis 5924f92fb442204dfae122b31b7ba7f922980946. Vor dem Merge war FormSubmit aktiv. Der Entwurf in Hochzeit/index.html wechselt zu Formspark. Empfänger im Dashboard eingerichtet, Gastbestätigung ausstehend. Anbieter archiviert Antworten, kostenloses Kontingent insgesamt 250.
- Formular und QR-Ziel bleiben erhalten. JSON-Versand mit Honeypot, Zeitlimit 12 Sekunden, Danke-Seite nach erfolgreicher Annahme. Bei Fehler bleiben Eingaben im offenen Formular, Wiederholung oder manueller Versand über die eigene E-Mail-App möglich.
- Chromium mit simuliertem Versand bei 390 und 1366 px geprüft (Validierung, Zusage, Absage, Timeout, 402 bzw. 403, Erfolg). Offene Punkte: echte Zustellung, Freigabe, CI und Live-Prüfung.

## 18.12.2026: Formspark veröffentlicht
- PR #385, fix/hochzeit-versand-timeout, Hochzeit/index.html, Vorschau 7a843af nach Test freigegeben, Merge bc4df19fed6494bbcd7b1f7cd9125e267d8c1f2a. Rücknahmebasis 5924f92fb442204dfae122b31b7ba7f922980946.
- Test vor Veröffentlichung mit synthetischen Angaben aus dem Formular über separaten HTTPS-Client wegen Zertifikatsfehler im Testbrowser. Formspark HTTP 200 und Eingang im Hauptpostfach bestätigt. Zweiter Empfänger laut letzter Prüfung unbestätigt. Restkontingent nach Test 249.
- PR-Prüfungen, Verify site und Pages-Deployment 50352219341 erfolgreich. HTTPS-Abruf von /Hochzeit/ identisch zum freigegebenen HTML. Chromium mit ausgeliefertem HTML, SVG und Danke-Seite bei 390 und 1366 px geprüft. Anker, Validierung, Überlauf, Erhalt der Eingaben bei Timeout, Ablehnung und Weiterleitung bei Erfolg geprüft. Versand beim Nachtest simuliert, keine weitere E-Mail.
- Nachpflege über separaten Dokumentations-PR, dessen Prüf- und Merge-Status in GitHub steht.
