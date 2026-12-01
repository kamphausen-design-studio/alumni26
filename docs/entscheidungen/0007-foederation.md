# 0007: Föderation zwischen Instanzen

Status: Vorschlag

Hängt ab von: 0006 (Backend und Betrieb). Ausführliche Notiz: Issue #9.

## Vorschlag

1. **Instanzen können Einträge miteinander teilen:** Möglichkeiten, Projekte und offene Treffen. Eine Instanz gibt eigene Einträge frei und empfängt Einträge von Partnerinstanzen.
2. **Nur auf dem Server.** Anfragen an fremde Server sind ausschließlich dem Server erlaubt, und nur an Partnerinstanzen, die die Verwaltung eingetragen hat. Für die Oberfläche gilt weiter: keine Anfragen an fremde Server, `connect-src 'self'`. Der Wächter `tests/no-external-requests.test.ts` bleibt unverändert.
3. **Freigabe je Eintrag**, mit Voreinstellung „intern“. Stufen: `internal`, `partners`, `public`.
4. **Keine Personendaten als Voreinstellung.** Geteilt werden Einträge der Organisation. Personenbezogene Angaben, etwa eine Ansprechperson, werden nur mit Einwilligung für einen eigenen Zweck übermittelt.
5. **Partnerschaft nur nach ausdrücklicher Bestätigung beider Seiten**, per Einladung. Jede Seite erhält ein eigenes Token mit diesen Eigenschaften:
   - nur die nötigen Rechte
   - begrenzte Laufzeit
   - jederzeit widerrufbar
   - gespeichert nur als Hash

   Später sollen Signaturen mit Schlüsseln je Instanz die Token ersetzen.
6. **Abruf statt Zustellung** als erster Schritt: Jede Instanz bietet einen versionierten, vorab beschriebenen Feed an. Löschungen werden mitgeteilt und wirken bei den Partnern sofort.
7. **Eingehende Daten sind nicht vertrauenswürdig.** Sie werden gegen ein Schema geprüft und in der Größe begrenzt. Angezeigt werden sie nur als reiner Text, Links nur mit `https:`, keine Bilder von fremden Servern. Moderation lässt sich je Partner einschalten.
8. **Mitmachen in der Herkunftsinstanz.** Wer sich einem fremden Eintrag anschließen will, wird zur Instanz geleitet, aus der der Eintrag stammt. Konten, die über mehrere Instanzen hinweg gelten, sind nicht Teil dieser Entscheidung.
9. **Bestehende offene Standards werden vor einem eigenen Format geprüft:** ActivityPub, schema.org, iCal.

## Begründung

- Das Möglichkeiten-Radar lebt von Angeboten der Partner und Dritter (siehe `docs/herkunft.md`, Anforderung 3). Heute ist das nur über `partnerIds` in der Konfiguration nachgestellt.
- Getrennte Instanzen bleiben getrennt (siehe `docs/sicherheit.md`). Föderation verbindet sie nur dort, wo beide Seiten es ausdrücklich wollen.
- Abruf ist einfacher zu betreiben als Zustellung und passt zum Ziel „wenig Betreuungsaufwand“.

## Folgen

- `AGENTS.md`, Abschnitt Sicherheit: Die Regel „keine Anfragen an fremde Server“ bekommt die Ausnahme für den Abruf durch den Server bei eingetragenen Partnern.
- Neue Begriffe im Glossar: Partnerinstanz, Quelle, Freigabe, Herkunft.
- `docs/datenschutz.md`: Feld `visibility`, gespiegelte Einträge mit Löschfrist, gegebenenfalls ein Zweck für die Übermittlung von Ansprechpersonen. Die rechtliche Bewertung prüfen Menschen.
- `docs/sicherheit.md`: Token, Signaturen, Prüfung eingehender Daten, Schutz vor Anfragen an interne Adressen (SSRF).
- `partnerIds` wird zu einer Liste von Partnern mit Adresse. Token stehen nie in Konfigurationsdateien.

## Offen

- Föderiert jede Instanz einzeln, oder gibt es einen gemeinsamen Verzeichnisdienst des Netzwerks?
- Wer verantwortet Inhalte, die eine Partnerinstanz anzeigt?
- Sind öffentliche Einträge auch ohne Token abrufbar, etwa für die Webseiten der Organisationen?
