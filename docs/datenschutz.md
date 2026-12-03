# Datenschutz

Grundlage ist die Datenschutz-Grundverordnung (DSGVO) in Verbindung mit dem deutschen Recht. Diese Datei beschreibt, wie Alumni26 gebaut wird, damit eine Organisation es datenschutzgerecht betreiben kann.

**Wichtig:** Diese Datei ersetzt keine Rechtsberatung. Verantwortlich im Sinne der DSGVO ist die Organisation, die eine Instanz betreibt, nicht dieses Projekt. Vor dem Betrieb mit echten Daten prüft die oder der Datenschutzbeauftragte der Organisation die Einrichtung.

## Grundsätze im Bau

| Grundsatz | Umsetzung in Alumni26 | DSGVO |
|---|---|---|
| Zweckbindung | Jede Verwendung von Daten gehört zu genau einem benannten Zweck (`purpose`) | Art. 5 Abs. 1 lit. b |
| Datenminimierung | Es gibt nur Felder, die im Verzeichnis unten stehen. Kein Geburtsdatum, keine Anschrift, kein Foto als Pflicht | Art. 5 Abs. 1 lit. c |
| Einwilligung je Zweck | Verzeichnis, Abgleich, Ort und Newsletter werden einzeln erteilt, mit Zeitstempel belegt und einzeln widerrufen | Art. 6 Abs. 1 lit. a, Art. 7 |
| Voreinstellung „aus“ | Ohne Einwilligung ist ein Mitglied für andere unsichtbar und erhält keine Vorschläge und keine E-Mails | Art. 25 |
| Transparenz | Jede Einwilligung erklärt in einem Satz, was geschieht. Der Finder nennt den Grund für jeden Vorschlag | Art. 12, 13 |
| Auskunft und Mitnahme | Ein Mitglied sieht jederzeit alle gespeicherten Daten und kann sie maschinenlesbar mitnehmen | Art. 15, 20 |
| Berichtigung und Löschung | Ein Mitglied ändert seine Angaben selbst und löscht sein Konto selbst | Art. 16, 17 |
| Keine Profilbildung durch Dritte | Keine Analysewerkzeuge, keine Einbettungen, keine Anfragen an fremde Server | Art. 5, 25, 44 ff. |
| Sicherheit | Siehe [sicherheit.md](sicherheit.md) | Art. 32 |

Der Abgleich im Finder ist ein automatischer Vorschlag. Er trifft keine Entscheidung über eine Person; jede Kontaktaufnahme geht von einem Menschen aus.

## Verzeichnis der Datenfelder

Jedes Feld mit Personenbezug steht hier, bevor es im Code erscheint. Löschfristen sind Vorschläge und werden von der betreibenden Organisation festgelegt.

| Feld | Zweck | Rechtsgrundlage | Wer sieht es | Löschung |
|---|---|---|---|---|
| `displayName` | Anzeige im Netzwerk | Einwilligung „Verzeichnis“ | andere Mitglieder, nur mit Einwilligung | mit dem Konto |
| `email` | Anmeldung, Benachrichtigung | Nutzungsverhältnis; Newsletter nur mit Einwilligung | nur das Mitglied und die Verwaltung der Instanz | mit dem Konto |
| `organisationId` | Zuordnung zur Organisation | Nutzungsverhältnis | Verwaltung | mit dem Konto |
| `topics` | Abgleich, Auswahl von Nachrichten | Einwilligung „Abgleich“ und „Verzeichnis“ | andere Mitglieder, nur mit Einwilligung „Verzeichnis“ | mit dem Konto oder bei Abwahl |
| `strengths` (Steckbrief: „Dabei helfe ich gern“, freie Angaben) | Andere finden die passende Ansprechperson | Einwilligung „Verzeichnis“ | andere Mitglieder, nur mit Einwilligung | mit dem Konto oder beim Entfernen |
| `lastName` (Pflicht bei der Anmeldung) | Nachvollziehbarkeit, wer im Netzwerk teilnimmt | Nutzungsverhältnis (von Menschen zu prüfen) | das Mitglied und die Verwaltung immer; andere Mitglieder nur mit Einwilligung „Verzeichnis“ und `showLastName` | mit dem Konto |
| `showLastName` | Wahl, ob andere den Nachnamen sehen; Voreinstellung aus | Einstellung der Person | nur das Mitglied | mit dem Konto |
| `about` („Über mich“, freier Text, höchstens 240 Zeichen) | Sich anderen kurz vorstellen | Einwilligung „Verzeichnis“ | andere Mitglieder, nur mit Einwilligung | mit dem Konto oder beim Leeren |
| `avatarSeed` (Zufallswert für den abstrakten Avatar) | Wiedererkennen ohne Foto | Einwilligung „Verzeichnis“ | andere sehen nur das daraus berechnete Bild | mit dem Konto |
| `place` (Ortsname, Koordinaten des Ortes) | Entfernung im Finder | Einwilligung „Ort“ | andere sehen höchstens den Ortsnamen; Koordinaten nie | bei Widerruf sofort |
| `consents` | Nachweis der Einwilligungen | rechtliche Verpflichtung zum Nachweis | nur das Mitglied und die Verwaltung | Frist nach Kontolöschung, von der Organisation festzulegen |
| Antworten im Finder | Bereits Beantwortetes nicht erneut zeigen; bei „Match“ die andere Person informieren | Einwilligung „Abgleich“ | „Match“: beide Beteiligten; „Kein Match“: niemand | bei Widerruf oder mit dem Konto |
| Anmeldungen zu Treffen | Platzvergabe | Nutzungsverhältnis | einladende Person, Verwaltung | nach dem Termin, Frist festzulegen |
| Unterstützungen in der Projektwerkstatt | Mitstreiter:innen für ein Vorhaben finden | Nutzungsverhältnis (von Menschen zu prüfen) | Person, die das Vorhaben eingebracht hat; andere sehen nur die Anzahl | beim Zurückziehen oder mit dem Konto |
| Eigene Fragen im Hilfe-Ruf (Text, Thema) | Hilfe aus dem Netzwerk bekommen | Nutzungsverhältnis (von Menschen zu prüfen) | andere Mitglieder | beim Löschen der Frage oder mit dem Konto, Frist festzulegen |

Steckbrief und „Über mich“ sind Freitextfelder. Die Oberfläche weist darauf hin, dort nichts über Gesundheit, Religion, politische Haltung oder andere besonders geschützte Angaben (Art. 9) und nichts über Dritte einzutragen; im Prototyp steht dieser Hinweis bisher nur bei „Über mich“.

Ein hochgeladenes Profilbild gibt es noch nicht. Der Avatar ist ein aus einem Zufallswert berechnetes, abstraktes Bild ohne Personenbezug außer der Zuordnung zum Konto.

Als Ort wird der Ortsname mit den Koordinaten der Ortsmitte gespeichert, keine Anschrift und kein Gerätestandort.

## Vor dem Betrieb mit echten Daten zu klären

Diese Punkte lassen sich nicht im Code lösen. Jede betreibende Organisation klärt sie mit ihrer oder ihrem Datenschutzbeauftragten.

1. **Verantwortlichkeit.** Betreiben mehrere Organisationen eine gemeinsame Instanz, liegt eine gemeinsame Verantwortlichkeit nahe (Art. 26) und braucht eine Vereinbarung.
2. **Auftragsverarbeitung.** Mit dem Hosting-Anbieter wird ein Vertrag nach Art. 28 geschlossen. Vorgabe des Projekts: Hosting in der EU, keine Übermittlung in Drittländer.
3. **Verzeichnis von Verarbeitungstätigkeiten** (Art. 30) und **Datenschutzerklärung** (Art. 13) der Organisation werden ergänzt.
4. **Datenschutz-Folgenabschätzung** (Art. 35): prüfen, ob sie nötig ist.
5. **Jüngere Mitglieder.** Netzwerke mit Mitgliedern unter 16 Jahren brauchen eine Regelung zur Einwilligung der Sorgeberechtigten (Art. 8).
6. **Überführung bestehender Kontaktdaten.** Wer bisher in einer Liste der Organisation steht, hat damit nicht in ein sichtbares Profil eingewilligt. Bestehende Kontakte werden eingeladen, nicht importiert.
7. **Meldewege** bei einer Datenpanne (Art. 33, 34).

## Regeln für die Entwicklung

- Im Repository, in Issues und in KI-Werkzeugen stehen niemals echte Personendaten.
- Beispielpersonen sind erfunden.
- Protokolle der Anwendung enthalten keine Personendaten.
