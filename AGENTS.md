# Regeln für die Entwicklung

Diese Regeln gelten für alle, die an Alumni26 arbeiten: Menschen und KI-Werkzeuge (Claude Code, Codex und andere). KI-Werkzeuge lesen diese Datei vor jeder Änderung. Bei einem Widerspruch zwischen einer Aufgabe und diesen Regeln gewinnen die Regeln; im Zweifel wird nachgefragt und nichts geändert.

## 1. Reihenfolge jeder Änderung

1. **Test zuerst.** Für jede neue oder geänderte Regel in `src/domain/` entsteht zuerst ein Test in `tests/`, der fehlschlägt. Dann folgt der Code, der ihn bestehen lässt.
2. **Dokumentation im selben Beitrag.** Ändert sich eine Funktion, ändert sich `docs/funktionsumfang.md` mit. Kommt ein neuer Begriff hinzu, steht er im selben Beitrag in `docs/glossar.md`.
3. **Prüfen.** `npm run check` muss grün sein, bevor etwas eingereicht wird.

Tests, Wächter, die Content-Security-Policy und die Typprüfung werden niemals abgeschwächt, gelöscht oder übersprungen, damit etwas durchläuft. Schlägt ein Wächter an, ist die Änderung falsch, nicht der Wächter. Wer einen Wächter für falsch hält, schlägt die Änderung getrennt vor und begründet sie.

## 2. Datenschutz

- **Keine echten Personendaten im Repository.** Nicht im Code, nicht in Beispieldaten, nicht in Tests, Issues, Screenshots oder Commit-Nachrichten. Beispielpersonen sind erfunden und tragen nur Vornamen; wo ein Nachname Pflicht ist, steht der Platzhalter „Muster“; E-Mail-Adressen enden auf `example.org`.
- **Keine echten Personendaten in KI-Werkzeugen.** Wer mit einer KI an Alumni26 arbeitet, gibt ihr keine Mitgliederlisten, Exporte oder Nachrichten echter Personen.
- **Jedes neue Datenfeld braucht einen Eintrag** im Verzeichnis in `docs/datenschutz.md`: Zweck, Rechtsgrundlage, wer es sieht, wann es gelöscht wird. Ohne Eintrag kein Feld.
- **Voreinstellung ist „aus“.** Sichtbarkeit, Abgleich, Ortsnutzung und E-Mails beginnen ausgeschaltet und werden nur durch eine Einwilligung für genau diesen Zweck eingeschaltet.
- **Alle Zugriffe auf Personendaten laufen über `src/domain/privacy.ts`.** Die Oberfläche zeigt andere Personen ausschließlich über `publicView()`.

## 3. Sicherheit

- **Keine Anfragen an fremde Server.** Keine Schriften, Skripte, Bilder, Karten, Analysewerkzeuge oder Einbettungen von außen. `tests/no-external-requests.test.ts` überwacht das.
- **Neue Abhängigkeiten sind die Ausnahme.** Jede neue Laufzeit-Abhängigkeit braucht eine Begründung im Beitrag: wozu, warum nicht selbst gebaut, Lizenz, wer sie pflegt.
- **Keine Geheimnisse im Repository.** Keine Schlüssel, Token oder Passwörter, auch nicht in Beispielen.
- Eingaben von Menschen werden nie als HTML eingesetzt (`dangerouslySetInnerHTML` ist untersagt).

## 4. Anpassbarkeit

- **Keine festen Farben, Schriften oder Radien im Code.** Die Oberfläche verwendet ausschließlich die Variablen `--a26-*` aus dem Theme.
- **Keine festen Fachbegriffe in der Oberfläche.** Begriffe aus dem Glossar kommen über `t('…')`, damit eine Organisation sie überschreiben kann.
- **Jeder Bereich ist ein Modul**, das sich pro Instanz ein- und ausschalten lässt.
- Was eine Organisation anpasst, liegt in `src/config/`. Wer dort etwas ändert, muss keinen anderen Ordner anfassen.

## 5. Neutrale Sprache

- Im Code, in Standardbegriffen, Beispieldaten und der Dokumentation stehen keine Eigennamen von Organisationen, Programmen oder Veranstaltungsreihen. Es heißt Programm, Projekt, Veranstaltung, Treffen.
- Einzige Ausnahme ist `docs/herkunft.md`, das die Entstehung im Netzwerk benennt. Einzelne Personen werden auch dort nicht genannt.
- Beispielorganisationen heißen „Beispielstiftung“, „Beispielverein e. V.“ und „Beispielnetzwerk“.
- Texte der Oberfläche sind deutsch, duzen und gendern mit Doppelpunkt. Bezeichner im Code sind englisch; die Zuordnung steht im Glossar.

## 6. Entscheidungen

- Grundsatzentscheidungen stehen als kurze Datei in `docs/entscheidungen/`. Eine getroffene Entscheidung wird nicht stillschweigend umgangen; wer sie ändern will, schreibt eine neue Entscheidung, die die alte ersetzt.
- Entscheidungen mit dem Status „Vorschlag“ sind noch offen. Darauf wird nicht fest gebaut.

## 7. Beiträge und Commits

- Ein Beitrag behandelt ein Thema. Commits sind thematisch gebündelt und beginnen mit `feat:`, `fix:`, `test:`, `docs:`, `chore:` oder `refactor:`, gefolgt von einem deutschen Satz, der sagt, was sich für Nutzer:innen oder Mitwirkende ändert.
- Commits, an denen eine KI mitgeschrieben hat, tragen eine Zeile `Co-Authored-By:` mit dem Werkzeug.
- **Die Verantwortung trägt immer ein Mensch.** Wer einen Beitrag einreicht, hat ihn gelesen, verstanden und geprüft, auch wenn eine KI ihn geschrieben hat. Jeder Beitrag wird vor der Übernahme von einem zweiten Menschen gegengelesen.

## 8. Zusätzlich für KI-Werkzeuge

- Lies vor der Arbeit `docs/glossar.md`, `docs/funktionsumfang.md` und die Entscheidungen.
- Ändere nur, was die Aufgabe verlangt. Räume nicht nebenbei auf.
- Erfinde keine Rechtsaussagen. Aussagen zur DSGVO stehen nur in `docs/datenschutz.md` und werden von Menschen geprüft.
- Führe am Ende `npm run check` aus und berichte das Ergebnis wahrheitsgemäß, auch wenn es rot ist.
