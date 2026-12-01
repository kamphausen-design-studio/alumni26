# Eine Instanz anpassen

Alles, was eine Organisation festlegt, liegt in `src/config/`. Der übrige Code bleibt unberührt.

## 1. Instanz beschreiben

`src/config/instances.json` enthält je Instanz einen Eintrag:

```json
{
  "id": "org-a",
  "name": "Beispielstiftung",
  "claim": "Ehemalige aus allen Programmen, ein Netzwerk",
  "themeId": "standard",
  "modules": ["finder", "radar", "help", "meetups", "workshop", "topics", "partners"],
  "partnerIds": ["org-b"],
  "terms": {
    "member": { "one": "Alumna/Alumnus", "other": "Alumni" }
  }
}
```

| Feld | Bedeutung |
|---|---|
| `name`, `claim` | Name und Leitsatz, erscheinen im Kopf |
| `themeId` | welches Theme gilt |
| `modules` | welche Bereiche eingeschaltet sind: `finder`, `radar`, `help`, `meetups`, `workshop`, `topics`, `partners` (Verwaltung der Partnerinstanzen). „Profil und Datenschutz“ ist immer da |
| `partnerIds` | Organisationen, deren Möglichkeiten im mittleren Ring des Radars erscheinen |
| `terms` | Begriffe, die bei euch anders heißen, jeweils in Einzahl und Mehrzahl |

Überschreibbare Begriffe: `member`, `organisation`, `program`, `project`, `event`, `meetup`, `request`, `offer`, `topic`, `network`. Was ihr nicht überschreibt, heißt wie im [Glossar](glossar.md).

## 2. Theme anlegen

Ein Theme ist eine Datei in `src/config/themes/`:

```json
{
  "id": "meins",
  "name": "Unser Erscheinungsbild",
  "colors": {
    "background": "#f6f7f9",
    "surface": "#ffffff",
    "text": "#141a2e",
    "muted": "#525a70",
    "accent": "#1f3fb0",
    "onAccent": "#ffffff",
    "highlight": "#f6ea6b",
    "border": "#d5d9e2"
  },
  "font": { "body": "system-ui, sans-serif", "display": "Georgia, serif" },
  "radius": "12px"
}
```

| Farbe | Wofür |
|---|---|
| `background`, `surface` | Seitenhintergrund und Flächen von Karten |
| `text`, `muted` | Schrift und Nebentext |
| `accent`, `onAccent` | Hausfarbe für Schaltflächen und Auswahl, mit der Schriftfarbe darauf |
| `highlight` | Hervorhebungen, etwa Klebezettel und Marken |
| `border` | Linien und Rahmen |

Danach das Theme in `src/config/index.ts` eintragen und `npm test` ausführen. Der Test prüft jedes Theme:

- Alle Farben sind vorhanden und als `#rrggbb` angegeben.
- Schrift ist auf jedem Hintergrund lesbar (Kontrast mindestens 4,5:1 nach WCAG AA).
- Das Theme lädt nichts von fremden Servern. Eigene Schriftdateien liegen im Projekt, nicht bei einem Schriftendienst.

## 3. Geplant

- Vorlagen (Templates) für Texte: Begrüßung, Einladungen, E-Mails, Datenschutzhinweise.
- Logo und eigene Schriftdateien je Instanz.
- Eigene Themenliste je Instanz.
- Einrichtung über eine Verwaltungsoberfläche statt über Dateien.
