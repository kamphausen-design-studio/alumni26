# Sicherheit

Ziel: Es fließen keine Daten ab, und niemand greift unerlaubt zu. Sicherheit wird von Anfang an mitgebaut und, wo möglich, von Tests überwacht.

## Was heute gilt (Klick-Prototyp)

| Maßnahme | Wie gesichert |
|---|---|
| Keine Anfragen an fremde Server: keine Schriften, Skripte, Bilder, Karten, Analysewerkzeuge | `tests/no-external-requests.test.ts` durchsucht den Quelltext |
| Content-Security-Policy: nur eigene Quellen, keine Netzwerkverbindungen (`connect-src 'none'`), keine Formularziele | in `index.html`, vom selben Test geprüft. Nur der Entwicklungsserver erlaubt `connect-src 'self'` für das automatische Neuladen (`vite.config.ts`); der Build bleibt unverändert |
| Kein Referrer nach außen | `index.html` |
| Themes können nichts von außen nachladen | `validateTheme()` lehnt `url(…)`, `@import` und Adressen ab |
| Keine echten Daten, keine Speicherung | Beispieldaten sind erfunden; der Prototyp hält alles nur im Arbeitsspeicher |
| Eingaben werden nie als HTML eingesetzt | Regel in `AGENTS.md` |
| Partnerinstanzen nur über https und öffentliche Domainnamen; Token werden nie gespeichert, nur ihre letzten vier Zeichen | `parsePartnerHost()`, `issueToken()`, `tests/federation.test.ts` |
| Abhängigkeiten werden bei jedem Beitrag auf bekannte Lücken geprüft | `npm audit` in der automatischen Prüfung |

**Bekannte Einschränkung:** Die Content-Security-Policy erlaubt eingebettete Skripte und Stile (`'unsafe-inline'`), damit sich der Prototyp als einzelne HTML-Datei weitergeben lässt. Für den Betrieb mit echten Daten entfällt das; die Richtlinie wird dann vom Server als Kopfzeile gesetzt.

## Was für den Betrieb mit echten Daten gilt

Diese Vorgaben sind verbindlich, sobald ein Backend entsteht. Jede bekommt dann einen Test.

1. **Zugriff nur nach Anmeldung und nur auf das Erlaubte.** Jede Abfrage wird auf dem Server geprüft, nie nur in der Oberfläche. Andere Mitglieder sind ausschließlich über die öffentliche Sicht (`publicView`) erreichbar.
2. **Verweigern als Voreinstellung.** Was nicht ausdrücklich erlaubt ist, ist verboten. Für jede Rolle gibt es Tests, die den verbotenen Zugriff versuchen.
3. **Getrennte Instanzen.** Daten verschiedener Instanzen sind technisch getrennt. Tests versuchen den Zugriff über die Grenze.
4. **Anmeldung ohne Passwortlisten.** Bevorzugt Anmeldung per Einmal-Link oder Passkey; falls Passwörter, dann nur als zeitgemäßer Hash und mit zweitem Faktor für die Verwaltung.
5. **Verschlüsselung** bei der Übertragung immer, bei der Speicherung für die Datenbank und alle Sicherungen.
6. **Hosting in der EU**, ohne Dienste, die Daten in Drittländer übermitteln.
7. **Protokolle ohne Personendaten**; Zugriffe der Verwaltung auf Personendaten werden nachvollziehbar festgehalten.
8. **Begrenzung von Abfragen**, damit niemand das Verzeichnis absaugen kann: keine Massenabfragen, keine Exportfunktion für fremde Profile.
9. **Sicherungen und Wiederherstellung** sind geübt; Löschungen wirken auch in Sicherungen nach einer festen Frist.
10. **Unabhängige Prüfung** vor dem ersten Betrieb mit echten Daten.

## Lieferkette

- Wenige Abhängigkeiten, jede begründet.
- Versionen sind in `package-lock.json` festgeschrieben.
- Keine Geheimnisse im Repository.

Sicherheitslücken melden: siehe [SECURITY.md](../SECURITY.md).
