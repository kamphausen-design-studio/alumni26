# Architektur

## Heute: Klick-Prototyp

```
Konfiguration (src/config)      Beispieldaten (src/data)
          │                              │
          ▼                              ▼
   Fachlogik (src/domain)  ◄──── Oberfläche (src/ui)
   rein, ohne Netzwerk            React, zeigt nur an
   und ohne Speicher
```

- **Fachlogik** enthält alle Regeln als reine Funktionen. Sie kennt weder Oberfläche noch Speicher und lässt sich deshalb vollständig testen und später unverändert auf einem Server verwenden.
- **Oberfläche** zeigt an und ruft die Fachlogik auf. Sie enthält keine eigenen Regeln zu Sichtbarkeit oder Abgleich.
- **Konfiguration** hält alles, was sich je Organisation unterscheidet.
- Es gibt kein Backend. Der Zustand lebt im Arbeitsspeicher und ist nach dem Neuladen weg.

Werkzeuge: TypeScript, React, Vite, Vitest. Der Build erzeugt statische Dateien, die auf jedem Webspace liegen können.

## Geplant

Die nächsten Schritte stehen als Entscheidungen mit dem Status „Vorschlag“ in [entscheidungen/](entscheidungen/README.md):

1. Erfahrungen mit bestehenden Plattformen im Netzwerk einholen, bevor ein Backend gebaut wird.
2. Datenmodell und Zugriffsregeln schriftlich festlegen, dann Tests, dann Code.
3. Die Schnittstelle (API) wird beschrieben, bevor sie gebaut wird; aus der Beschreibung entsteht die Dokumentation.
4. Jede Organisation soll eine Instanz selbst betreiben können (Self-Hosting in der EU).
