# Alumni26 (Arbeitstitel)

Eine offene, anpassbare Plattform für Alumni-Netzwerke von Stiftungen und Vereinen. Mitglieder finden zueinander: für Projekte, Treffen und gegenseitige Hilfe.

**Stand:** Klick-Prototyp mit erfundenen Daten. Es gibt noch kein Backend, keine Anmeldung und keine echten Personendaten.

Die Idee stammt aus dem Design-Thinking-Workshop des Stiftungsnetzwerks Alumniarbeit am 12. November 2026. Mehrere Gruppen haben dort unabhängig voneinander eine gemeinsame Plattform skizziert. Dieses Repository baut sie offen und nach den Bedürfnissen der beteiligten Organisationen. Die Herleitung steht in [docs/herkunft.md](docs/herkunft.md).

## Grundsätze

1. **Offen.** Quelltext, Entscheidungen und Dokumentation sind öffentlich. Lizenz: EUPL-1.2.
2. **Datenschutz zuerst.** Grundlage ist die DSGVO. Voreinstellung ist „nichts sichtbar“, jede Verwendung von Daten braucht einen Zweck. Siehe [docs/datenschutz.md](docs/datenschutz.md).
3. **Sicher gebaut.** Keine Anfragen an fremde Server, keine Tracker, strenge Content-Security-Policy, von Tests überwacht. Siehe [docs/sicherheit.md](docs/sicherheit.md).
4. **Testgetrieben.** Erst der Test, dann der Code. Die Fachlogik ist vollständig von Tests abgedeckt.
5. **Anpassbar.** Jede Organisation legt Aussehen, Begriffe und Module in Konfigurationsdateien fest, ohne den Code anzufassen. Siehe [docs/anpassung.md](docs/anpassung.md).
6. **Neutral in der Sprache.** Im Code und in den Standardtexten stehen keine Eigennamen von Organisationen oder Programmen. Die Begriffe stehen im [Glossar](docs/glossar.md).
7. **Mit KI entwickelt, von Menschen verantwortet.** Die Regeln dafür gelten für Menschen und KI-Werkzeuge gleichermaßen und stehen in [AGENTS.md](AGENTS.md).

## Ausprobieren

Voraussetzung ist Node.js ab Version 22.

```bash
npm install
npm run dev          # Prototyp lokal starten
npm test             # alle Tests
npm run check        # Typprüfung, Tests und Build; muss vor jedem Beitrag grün sein
npm run build:single # eine einzelne HTML-Datei zum Weitergeben (dist-single/index.html)
```

Im Prototyp lassen sich oben „Organisation“ und „Theme“ umschalten. So wird sichtbar, wie dieselbe Software bei drei erfundenen Organisationen aussieht und heißt.

## Was der Prototyp zeigt

| Bereich | Idee aus dem Workshop | Stand |
|---|---|---|
| Finder | Matchmaking für Engagement: „Ich suche“, „Ich biete“, Match oder kein Match | klickbar, Abgleich nach Themen, Ort und Radius getestet |
| Möglichkeiten-Radar | Eigene Angebote, Partnerangebote, Angebote Dritter in drei Ringen | klickbar |
| Hilfe-Ruf | Sich gegenseitig bei Herausforderungen helfen | klickbar |
| Treffen | Treffen vor Ort, regional und online, Spieleabende | klickbar |
| Projektwerkstatt | Dezentrale Vorhaben von der Idee bis zur Umsetzung | klickbar |
| Themen | Newsletter nur zu gewählten Themen | klickbar |
| Profil und Datenschutz | Einwilligungen je Zweck, Vorschau, Auskunft, Löschung | klickbar, Regeln getestet |

Der vollständige Funktionsumfang mit den Schnittstellen der Fachlogik steht in [docs/funktionsumfang.md](docs/funktionsumfang.md).

## Aufbau

```
src/domain/   Fachlogik ohne Oberfläche, vollständig getestet
src/config/   Themes und Instanz-Konfigurationen (hier passt eine Organisation alles an)
src/data/     erfundene Beispieldaten
src/ui/       Oberfläche des Klick-Prototyps
tests/        Tests, darunter die Wächter für Datenabfluss und neutrale Begriffe
docs/         Dokumentation, Glossar, Entscheidungen
```

## Mitmachen

Lies zuerst [CONTRIBUTING.md](CONTRIBUTING.md). Kurz gesagt: Vorschlag als Issue, Test zuerst, Dokumentation im selben Beitrag, `npm run check` grün. Sicherheitslücken bitte nicht öffentlich melden, siehe [SECURITY.md](SECURITY.md).

## Offene Punkte

Die noch nicht getroffenen Entscheidungen stehen in [docs/entscheidungen/](docs/entscheidungen/README.md) mit dem Status „Vorschlag“.
