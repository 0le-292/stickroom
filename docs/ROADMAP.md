# Roadmap

Stand: 28.12.2026. Was Stufe 1 enthält, steht in der [Spec](specs/stufe-1.md).

| Abschnitt | Inhalt | Stand |
|---|---|---|
| Muster | Klickbares Muster für Sticky und Sidebar | freigegeben |
| **M1 Grundlage** | Pin Notes übernommen und gekürzt, Speicherung, Updates, „Stickroom Test“, Versuch für Docked | läuft, Branch `m1` |
| M2 Sidebar | Vier Verhalten, Suche, Herausziehen, mehrere Monitore, neues Aussehen | offen |
| M3 Alltag | Trash, Templates, Erinnerungen, Backup, Settings, Start mit Windows | offen |
| Stufe 2 | Verbindung zu Taskroom | nach Stufe 1 im Alltag |
| Stufe 3 | Eigene iPhone-App für LiveContainer | nach Stufe 2 |

## M1 im Einzelnen

- [x] Code von Pin Notes 1.4.0 übernommen, Lizenztext liegt in `docs/lizenzen/`
- [x] Eigener Name, eigene Kennung, eigener Datenordner. Updates und Release-Automatik des Originals sind weg
- [x] Entfernt: Export, Import, Obsidian-Abgleich, Mac, Chinesisch, Tastenkürzel, Einklappen am Rand, Knopf zum Ausblenden
- [x] Prüfung gegen unerwartete Internetzugriffe
- [x] Technischer Versuch für Docked auf Windows: [geht](versuche/docked.md)
- [ ] Speicherung: jeder Sticky einzeln, Inhalt getrennt vom Platz auf dem Bildschirm
- [ ] Leere Stickies verschwinden beim Schließen
- [ ] Updates wie in Builderr, dafür braucht es den Schlüssel des Nutzers
- [ ] „Stickroom Test“ für die Abnahme, eigenes Symbol
- [ ] Klickliste für die Abnahme

Die Liste aller Stickies sieht bis M2 noch aus wie in Pin Notes. Dann ersetzt die Sidebar sie.
