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

Termine vor Ort und online mit Platzzahl, in den Formaten des Netzwerks: Regionaltreffen, Spieleabend, Jahrestreffen, kollegiale Fallberatung, Dialogabend. Mitglieder melden sich an und ab; ausgebuchte Termine nehmen keine Anmeldung an.

### Projektwerkstatt (`workshop`)

Vorhaben in drei Stufen: Idee, Team gesucht, in Umsetzung. Mitglieder schließen sich an.

### Themen (`topics`)

Ein Mitglied wählt Themen. Sie steuern den Finder und, nach Einwilligung, einen Newsletter nur zu diesen Themen.

### Partnerinstanzen (`partners`, Verwaltung)

Attrappe zum Vorschlag in Entscheidung 0007. Es wird nichts versendet.

- Eine andere Instanz wird per Einladung eingetragen: Name und Adresse. Erlaubt sind nur https und öffentliche Domainnamen, keine internen Namen und keine IP-Adressen.
- Eine eingeladene Instanz gibt nichts frei, bis die andere Seite bestätigt hat. Im Prototyp lässt sich die Bestätigung simulieren.
- Je Partner einzeln freigeben: Möglichkeiten, Projekte, offene Treffen. Voreinstellung: nichts.
- Moderation je Partner: Einträge des Partners erscheinen erst nach Prüfung. Voreinstellung: an.
- Token erzeugen, erneuern und widerrufen. Ein Token gilt 90 Tage und wird nur einmal angezeigt; gespeichert werden nur seine letzten vier Zeichen.
- Partnerschaft beenden.

### Profil und Datenschutz (immer vorhanden)

- Mein Profil: abstrakter Avatar (neu würfelbar, Platzhalter für ein späteres Profilbild) und der volle Name. Vor- und Nachname sind bei der Anmeldung Pflicht; die Verwaltung sieht immer den vollen Namen. Andere Mitglieder sehen den Nachnamen nur, wenn „Nachnamen zeigen“ eingeschaltet ist; Voreinstellung ist nur der Vorname.
- Stille Teilnahme: Ohne Einwilligung „Verzeichnis“ (Voreinstellung) erscheint das Profil für andere gar nicht.
- „Über mich“: kurze Beschreibung, höchstens 240 Zeichen, mit Zähler und Hinweis auf besonders geschützte Angaben.
- Steckbrief „Dabei helfe ich gern“ in eigenen Worten pflegen.
- Einwilligungen je Zweck erteilen und widerrufen, mit Datum. Das Beispielprofil im Prototyp startet ohne Einwilligungen und ohne Ort; beim Einschalten von „Ort“ trägt der Prototyp einen Beispielort ein.
- Vorschau „So sehen dich andere“.
- Alle gespeicherten Daten anzeigen: Profil, Einwilligungen, Antworten im Finder, Anmeldungen zu Treffen, Unterstützungen in der Projektwerkstatt und eigene Fragen im Hilfe-Ruf.
- Konto und alle Daten löschen (im Prototyp ohne Wirkung).

## Leitlinien für die Oberfläche

Sie stammen aus den Rückmeldungen im Workshop und gelten für jeden Bereich.

1. **Wenig Hürden, wenig Bürokratie.** Jede Handlung kommt mit so wenigen Angaben wie möglich aus. Pflichtfelder sind die Ausnahme.
2. **Ohne Show-off.** Profile zeigen, wobei jemand hilft, nicht, was jemand erreicht hat. Es gibt keine Zähler für Kontakte, keine Abzeichen, keine Ranglisten von Personen.
3. **Spielerisch.** Zueinanderfinden darf leicht sein, wie beim Finder.
4. **Selbstverwaltung.** Mitglieder laden selbst ein, starten selbst Vorhaben und beantworten einander Fragen. Die Geschäftsstelle moderiert.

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
| `withdraw(member, purpose, now)` | Mitglied, Zweck, Zeitstempel | Mitglied mit widerrufener Einwilligung; der Nachweis bleibt. Beim Zweck `location` wird der gespeicherte Ort sofort gelöscht |
| `publicView(member)` | Mitglied | was andere sehen (Vorname, Nachname nur mit `showLastName`, Avatar, „Über mich“, Themen, Steckbrief, ggf. Ortsname), oder `null`. Nie E-Mail-Adresse oder Koordinaten, nie Zähler oder Ranglisten |
| `setAbout(member, text)` | Mitglied, Text | „Über mich“ ohne Leerraum am Rand, höchstens 240 Zeichen (`ABOUT_MAX`); leer entfernt das Feld |
| `exportMemberData(member, now, activity)` | Mitglied, Zeitstempel, Aktivität (Finder-Antworten, Anmeldungen, Unterstützungen, eigene Fragen) | alle gespeicherten Daten als JSON |

Zwecke: `directory` (Verzeichnis), `matching` (Abgleich), `location` (Ort), `newsletter`.

### `src/domain/radar.ts` (Tests: `tests/radar.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `ringOf(opportunity, instance)` | Möglichkeit, Instanz | `'own'`, `'partner'` oder `'third'` |
| `groupByRing(opportunities, instance)` | Möglichkeiten, Instanz | Möglichkeiten je Ring |
| `blipAngle(i, n, ringIndex)` | Platz im Ring, Anzahl, Ring | Winkel des Punkts; kein Punkt liegt auf der gestrichelten Linie |

### `src/domain/avatar.ts` (Tests: `tests/avatar.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `avatarShapes(seed)` | Zufallswert | Hintergrund und zwei bis drei Formen in Theme-Farben, für denselben Wert immer gleich |

### `src/domain/federation.ts` (Tests: `tests/federation.test.ts`)

| Funktion | Eingabe | Ergebnis |
|---|---|---|
| `parsePartnerHost(address)` | eingegebene Adresse | `{ host }` oder `{ error }`; nur https, keine Zugangsdaten, keine internen Namen oder IP-Adressen |
| `addPartner(partners, { name, address }, id)` | bisherige Partner, Eingabe, neue Kennung | `{ partners, errors }`; neue Partner sind eingeladen, geben nichts frei, Moderation an |
| `confirmPartner(partner)` | Partner | Partner mit Status „bestätigt“ |
| `issueToken(partner, token, now)` | Partner, neues Token, Zeitstempel | Partner mit Token-Angaben (nur die letzten vier Zeichen, Ablauf nach 90 Tagen); nur für bestätigte Partner |
| `revokeToken(partner, now)` | Partner, Zeitstempel | Partner mit widerrufenem Token |
| `tokenStatus(partner, now)` | Partner, Zeitstempel | `'none'`, `'valid'`, `'expired'` oder `'revoked'` |
| `toggleScope(partner, scope)` | Partner, Bereich | Partner mit umgeschalteter Freigabe |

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
| `tests/app.test.tsx` | Der Prototyp ist als solcher gekennzeichnet; Widerruf schaltet den Finder ab; die Vorschau zeigt keine E-Mail-Adresse; ein neues Token ist nur einmal sichtbar |

## Noch nicht vorhanden

Anmeldung und Konten, Speicherung, Nachrichten zwischen Mitgliedern, Verwaltung für die Geschäftsstelle, Benachrichtigungen, Mehrsprachigkeit, eine Schnittstelle nach außen (API). Die API wird beschrieben, bevor sie gebaut wird, und diese Datei um sie ergänzt.
