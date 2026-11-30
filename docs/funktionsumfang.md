# Funktionsumfang

Diese Datei beschreibt, was Alumni26 kann. Sie wird im selben Beitrag geändert wie der Code. Zu jeder Regel gibt es mindestens einen Test; die Testdatei steht jeweils dabei.

## Bereiche

### Finder (`finder`)

Zeigt einem Mitglied nacheinander Gesuche und Angebote anderer, die zu ihm passen. Das Mitglied antwortet mit „Match“ oder „Kein Match“.

- Der Finder zeigt nur etwas, wenn das Mitglied dem Zweck „Abgleich“ zugestimmt hat.
- Ein Eintrag ist erreichbar, wenn er online stattfindet oder der Ort des Mitglieds im Radius des Eintrags liegt.
- Der Ort des Mitglieds wird nur mit Einwilligung für den Zweck „Ort“ verwendet. Ohne sie erscheinen nur Online-Einträge.
- Eigene, nicht erreichbare und bereits beantwortete Einträge erscheinen nicht.
- Die Reihenfolge richtet sich nach dem Anteil gemeinsamer Themen.
- Ein „Kein Match“ ist für niemanden sichtbar.
- Der Finder nennt bei jedem Eintrag den Grund, warum er erscheint.

### Möglichkeiten-Radar (`radar`)

Zeigt Möglichkeiten in drei Ringen: eigene Angebote der Organisation, Angebote ihrer Partner, Angebote Dritter.

### Hilfe-Ruf (`help`)

Ein Mitglied stellt eine Frage, andere antworten. Fragen sind offen oder gelöst.

### Treffen (`meetups`)

Termine vor Ort und online mit Platzzahl. Mitglieder melden sich an und ab; ausgebuchte Termine nehmen keine Anmeldung an.

### Projektwerkstatt (`workshop`)

Vorhaben in drei Stufen: Idee, Team gesucht, in Umsetzung. Mitglieder schließen sich an.

### Themen (`topics`)

Ein Mitglied wählt Themen. Sie steuern den Finder und, nach Einwilligung, einen Newsletter nur zu diesen Themen.

### Profil und Datenschutz (immer vorhanden)

- Einwilligungen je Zweck erteilen und widerrufen, mit Datum.
- Vorschau „So sehen dich andere“.
- Alle gespeicherten Daten anzeigen.
- Konto und alle Daten löschen (im Prototyp ohne Wirkung).

## Schnittstellen der Fachlogik

Alle Funktionen sind rein: Sie verändern ihre Eingaben nicht und greifen weder auf Netzwerk noch auf Speicher zu.

### `src/domain/matching.ts` (Tests: `tests/matching.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `distanceKm(a, b)` | zwei Punkte mit `lat` und `lon` | Luftlinie in Kilometern |
| `matchRequest(request, member)` | ein Eintrag, ein Mitglied | `{ reachable, sharedTopics, score }` |
| `rankRequests(requests, member, decisions)` | alle Einträge, ein Mitglied, bisherige Antworten | die Einträge, die der Finder zeigt, beste Passung zuerst |
| `applyDecision(decisions, requestId, decision)` | bisherige Antworten, Eintrag, `'interested'` oder `'pass'` | neue Antworten |

### `src/domain/privacy.ts` (Tests: `tests/privacy.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `hasConsent(member, purpose)` | Mitglied, Zweck | gilt aktuell eine Einwilligung? |
| `grant(member, purpose, now)` | Mitglied, Zweck, Zeitstempel | Mitglied mit neuer Einwilligung |
| `withdraw(member, purpose, now)` | Mitglied, Zweck, Zeitstempel | Mitglied mit widerrufener Einwilligung; der Nachweis bleibt |
| `publicView(member)` | Mitglied | was andere sehen, oder `null`. Nie E-Mail-Adresse oder Koordinaten |
| `exportMemberData(member, now)` | Mitglied, Zeitstempel | alle gespeicherten Daten als JSON |

Zwecke: `directory` (Verzeichnis), `matching` (Abgleich), `location` (Ort), `newsletter`.

### `src/domain/radar.ts` (Tests: `tests/radar.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `ringOf(opportunity, instance)` | Möglichkeit, Instanz | `'own'`, `'partner'` oder `'third'` |
| `groupByRing(opportunities, instance)` | Möglichkeiten, Instanz | Möglichkeiten je Ring |

### `src/domain/theme.ts` (Tests: `tests/theme.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `validateTheme(theme)` | Theme | Liste verständlicher Fehler; leer heißt gültig |
| `contrastRatio(a, b)` | zwei Farben `#rrggbb` | Kontrast nach WCAG, 1 bis 21 |
| `themeToCssVars(theme)` | Theme | CSS-Variablen `--a26-*` |

### `src/domain/terms.ts` und `src/domain/instance.ts` (Tests: `tests/terms.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `createTerms(overrides)` | überschriebene Begriffe einer Instanz | Funktion `t(key, count)` für Einzahl und Mehrzahl |
| `enabledModules(instance)` | Instanz | eingeschaltete Module in fester Reihenfolge |

## Wächter

| Test | Was er sichert |
|---|---|
| `tests/no-external-requests.test.ts` | Kein Quelltext enthält eine fremde Adresse; die Content-Security-Policy bleibt streng |
| `tests/terms.test.ts` | Jeder Standardbegriff steht im Glossar; jede Instanz verweist auf ein vorhandenes Theme |
| `tests/theme.test.ts` | Alle mitgelieferten Themes sind vollständig, kontrastreich und laden nichts von außen |
| `tests/app.test.tsx` | Der Prototyp ist als solcher gekennzeichnet; Widerruf schaltet den Finder ab; die Vorschau zeigt keine E-Mail-Adresse |

## Noch nicht vorhanden

Anmeldung und Konten, Speicherung, Nachrichten zwischen Mitgliedern, Verwaltung für die Geschäftsstelle, Benachrichtigungen, Mehrsprachigkeit, eine Schnittstelle nach außen (API). Die API wird beschrieben, bevor sie gebaut wird, und diese Datei um sie ergänzt.
