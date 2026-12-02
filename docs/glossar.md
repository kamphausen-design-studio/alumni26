# Glossar

Die Begriffe hier sind **Vorschläge** und werden gemeinsam geklärt. Jede Organisation kann die Anzeige einzelner Begriffe in ihrer Instanz überschreiben (siehe [anpassung.md](anpassung.md)); die Bezeichner im Code bleiben gleich.

Eigennamen von Organisationen, Programmen oder Veranstaltungsreihen stehen weder hier noch im Code.

| Begriff | Bezeichner im Code | Bedeutung | Status |
|---|---|---|---|
| Organisation | `organisation` | Stiftung, Verein oder andere Einrichtung, die ein Netzwerk trägt | Vorschlag |
| Instanz | `instance` | Eine eingerichtete Installation von Alumni26 mit eigenem Aussehen, eigenen Begriffen und Modulen. Gehört einer oder mehreren Organisationen | Vorschlag |
| Netzwerk | `network` | Alle Mitglieder einer Instanz | Vorschlag |
| Mitglied | `member` | Eine Person mit Konto in einer Instanz. Organisationen nennen sie oft Alumna, Alumnus, Alumni oder Ehemalige | Vorschlag |
| Programm | `program` | Ein dauerhaftes Angebot einer Organisation, an dem Menschen teilnehmen oder teilgenommen haben | Vorschlag |
| Projekt | `project` | Ein zeitlich begrenztes Vorhaben, oft von Mitgliedern selbst getragen | Vorschlag |
| Veranstaltung | `event` | Ein Termin, zu dem eine Organisation einlädt | Vorschlag |
| Treffen | `meetup` | Ein Termin, zu dem Mitglieder einander einladen, vor Ort oder online | Vorschlag |
| Thema | `topic` | Ein Interessengebiet. Dient dem Abgleich im Finder und der Auswahl von Nachrichten | Vorschlag |
| Gesuch | `request` (`kind: 'request'`) | „Ich suche“: Ein Mitglied sucht Menschen, Wissen oder Mittel | Vorschlag |
| Angebot | `offer` (`request` mit `kind: 'offer'`) | „Ich biete“: Ein Mitglied bietet Zeit, Wissen oder Mittel an | Vorschlag |
| Match | `decision: 'interested'` | Ein Mitglied zeigt Interesse an einem Gesuch oder Angebot | Vorschlag |
| Möglichkeit | `opportunity` | Ein Eintrag im Möglichkeiten-Radar: Fortbildung, Förderung, Ausschreibung | Vorschlag |
| Ring | `ring` (`own`, `partner`, `third`) | Herkunft einer Möglichkeit: eigene Organisation, Partner, Dritte | Vorschlag |
| Partner | `partnerIds` | Eine andere Organisation, deren Möglichkeiten im mittleren Ring erscheinen | Vorschlag |
| Steckbrief | `strengths` | Was ein Mitglied in eigenen Worten über sich angibt: wobei es gern hilft. Im Workshop „digitales Freundebuch“ genannt | Vorschlag |
| Über mich | `about` | Kurze Beschreibung eines Mitglieds in eigenen Worten, höchstens 240 Zeichen | Vorschlag |
| Avatar | `avatarSeed` | Abstraktes Bild, das aus einem Zufallswert berechnet wird. Platzhalter, bis es Profilbilder gibt | Vorschlag |
| Hilfe-Ruf | `helpCall` | Eine Frage eines Mitglieds an das Netzwerk | Vorschlag |
| Einwilligung | `consent` | Zustimmung eines Mitglieds zu genau einem Zweck, jederzeit widerrufbar | Vorschlag |
| Zweck | `purpose` | Wofür Daten verwendet werden: Verzeichnis, Abgleich, Ort, Newsletter | Vorschlag |
| Partnerinstanz | `Partnership` | Eine andere Instanz, mit der eine Instanz nach beidseitiger Bestätigung Einträge teilt (siehe Entscheidung 0007) | Vorschlag |
| Freigabe | `scopes` | Was eine Instanz für eine Partnerinstanz freigibt: Möglichkeiten, Projekte, offene Treffen | Vorschlag |
| Token | `token` | Geheimer Schlüssel, mit dem eine Partnerinstanz freigegebene Einträge abrufen darf. Läuft ab und ist widerrufbar | Vorschlag |
| Modul | `module` | Ein Bereich der Software, der sich je Instanz ein- und ausschalten lässt | Vorschlag |
| Theme | `theme` | Farben, Schriften und Rundungen einer Instanz | Vorschlag |

## Zu klären

- „Mitglied“ kann mit der Vereinsmitgliedschaft verwechselt werden. Alternativen: „Person“, „Teilnehmende“.
- „Angebot“ wird doppelt verwendet (im Finder und im Radar). Im Code sind es bereits zwei getrennte Dinge (`offer` und `opportunity`); in der Oberfläche heißt der Radar-Eintrag deshalb „Möglichkeit“.
- Braucht es „Gruppe“ (Regionalgruppe, Jahrgang) als eigenen Begriff?
- „Finder“, „Match“ und „Hilfe-Ruf“ sind Arbeitstitel aus dem Workshop.
