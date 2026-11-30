# 0005: Anpassung über Konfigurationsdateien

Status: Vorschlag

## Vorschlag

Aussehen (Theme), Begriffe und Module einer Instanz stehen in Dateien unter `src/config/`. Die Oberfläche verwendet ausschließlich die Variablen des Themes und die Begriffe der Instanz. Tests prüfen jedes Theme auf Vollständigkeit, Lesbarkeit und darauf, dass es nichts von außen lädt.

## Begründung

Jede Stiftung und jeder Verein soll die Software ohne Programmierkenntnisse an sich anpassen können, und Anpassungen dürfen Aktualisierungen nicht erschweren.

## Folgen

Feste Farben oder feste Fachbegriffe im Code sind ein Fehler (siehe `AGENTS.md`).
