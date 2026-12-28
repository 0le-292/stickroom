# Stufe 1: Stickroom rein lokal auf Windows

Stand: 28.12.2026. **Freigegeben am 28.12.2026**, ergänzt nach der Freigabe des Musters am selben Tag. Begriffe: [GLOSSARY.md](../../GLOSSARY.md).

„Entschieden“ hat der Nutzer festgelegt oder bestätigt. „Vorschlag“ stammt von Claude und ist mit freigegeben.

## 1. Ziel

Ein eigenes Programm, ähnlich wie Microsofts Sticky Notes, aber auf den Nutzer zugeschnitten: Er weiß, was darin passiert,
bestimmt die Funktionen selbst und kann es später mit Taskroom verbinden.

**Gelungen ist Stufe 1**, wenn Stickroom Microsofts Sticky Notes im Alltag ersetzt und dabei kein Sticky verloren geht.

## 2. Entschieden

### Stickies

- Neue Stickies sind angeheftet. Der Pin gilt je Sticky.
- Text, Fett, Aufzählungen, Kästchen zum Abhaken, Farben, Schriftauswahl.
- Screenshots kommen per Einfügen hinein. Einen eigenen Aufnahme-Knopf gibt es nicht.
- Ein Knopf zum Schließen (X). Der Sticky bleibt in der Sidebar. Kein zusätzliches Ausblenden je Sticky.
- Die Knöpfe am Sticky erscheinen bei Bedarf: wenn die Maus darüber ist oder man schreibt. In den Settings auf „immer“
  umstellbar. Ein gesetzter Pin bleibt sichtbar.
- Ein leerer Sticky verschwindet beim Schließen ganz.
- Einzelne Stickies klappen nicht am Bildschirmrand ein.
- Über Spielen und Videos im Vollbild liegt nichts.

### Sidebar

- Vier Verhalten: Docked, Overlay, Auto-hide, Window. Bei den ersten drei sind Monitor, Seite und Breite wählbar.
- Window verhält sich wie ein normales Fenster: frei verschiebbar, Größe frei wählbar, andere Fenster können es verdecken.
- Beim allerersten Start aufgeklappt und Docked. Danach merkt sie sich Monitor, Seite, Breite, Verhalten und ob sie
  aufgeklappt war, bei Window Platz und Größe. Fehlt der gemerkte Monitor, nimmt sie vorerst den Hauptmonitor.
- Oben „New sticky“ und Suche, darunter alle Stickies, zuletzt geänderte zuerst. Offene sind markiert.
- Die Liste zeigt Zeilen, in den Settings auf Karten umstellbar.
- Klick öffnet einen Sticky an seinem letzten Platz. Herausziehen legt ihn dort ab, wo man loslässt.

### Löschen

- Nach Delete 10 Sekunden Undo, danach 30 Tage im Trash, auch die Screenshots.
- Im Trash gibt es Restore und Purge von Hand.

### Vorlagen und Erinnerungen

- Mitgelieferte Templates: To-do, Meeting, Einkauf. Eigene entstehen über „Save as template“ am Sticky.
- Erinnerungen bleiben wie in Pin Notes erhalten.

### Programm

- Keine Tastenkürzel, die im ganzen System gelten.
- Start mit Windows ist wählbar und am Anfang aus.
- Backup täglich in einen gewählten Ordner, die letzten 14 bleiben.
- Aussehen: Stickies ähnlich wie bei Microsoft, Sidebar wie Taskroom. Wählbar sind Hell, Dunkel und „wie Windows“, weitere
  Designs später. Oberfläche englisch.
- Updates wie in Builderr, siehe Abschnitt 4.

### Nicht dabei

Mac, Firmen-PC, Import alter Microsoft-Zettel, PDF- und Word-Export, Öffnen von Dateien als Sticky, Obsidian-Abgleich,
Verbindung zu Taskroom, Abgleich zwischen Geräten.

## 3. Vorschläge für die übrigen Einzelheiten

- **Ohne Tastenkürzel:** Ein Klick auf das Symbol neben der Uhr klappt die Sidebar auf und zu. Sein Menü enthält „New sticky“,
  „Hide all“, „Settings“ und „Quit“. Neue Stickies entstehen auch über ein Plus an jedem Sticky.
- **Beenden:** Einmal gestartet läuft Stickroom weiter, bis man „Quit“ wählt.
- **Erinnerung:** Sie öffnet auch einen geschlossenen Sticky. War Stickroom aus, kommt sie beim nächsten Start. Bei Vollbild
  wartet sie, bis das Vollbild endet. Im Trash löst sie nicht aus.
- **Window ist zu oder verdeckt:** Das Symbol neben der Uhr öffnet es oder holt es nach vorn. In der Taskleiste steht es wie jedes
  andere Fenster.
- **Zugeklappt bei Docked:** Die anderen Fenster bekommen den Platz zurück.
- **Schrift am Anfang:** die normale Windows-Schrift.
- **Backup-Ordner nicht erreichbar:** Stickroom zeigt das an und versucht es später erneut.
- **Purge und Backup:** Purge entfernt nichts aus vorhandenen Backups. Dort kann ein Sticky noch bis zu 14 Backups lang liegen.
  Der Hinweis steht beim Purge.

## 4. Updates und Testversion

Ablauf wie in Builderr:

- Ein Merge auf `main` veröffentlicht eine neue Version. Den Merge macht nur der Nutzer.
- Auto-update ist an und abschaltbar: Stickroom sucht beim Start und lädt still. Eingespielt wird mit „Restart now“ oder beim
  Beenden. Vorher wird alles gespeichert.
- Ein Pull Request nach `main` baut „Stickroom Test“ für die Abnahme, mit eigenen Stickies und ohne App updates.

**Unterschied zu Builderr:** Die Technik von Pin Notes nimmt nur Updates an, die mit einem eigenen Schlüssel unterschrieben sind.
Der Nutzer hinterlegt ihn einmalig als Geheimnis bei GitHub und bewahrt eine Kopie auf. Er steht nie im Repo. Geht er verloren,
muss eine neue Version einmal von Hand installiert werden.

## 5. Daten und Vertrauen

- Stickies und Screenshots liegen nur auf dem PC und im gewählten Backup-Ordner.
- Einziger Internetzugriff ist die Update-Suche bei GitHub. Eine automatische Prüfung schlägt an, wenn im Code oder durch einen
  neuen Fremdbaustein ein weiterer Zugriff dazukommt.
- `docs/was-stickroom-macht.md` erklärt in Alltagssprache, was gespeichert wird und wohin.
- Jeder Sticky wird einzeln gespeichert. Sein Inhalt ist vom Platz auf dem Bildschirm getrennt, damit der spätere Abgleich nur den
  Inhalt überträgt.
- Test-first bei allem, was Stickies verlieren, verdoppeln oder überschreiben kann.

## 6. Wege

| Weg | Dafür | Dagegen |
|---|---|---|
| **Pin Notes übernehmen und kürzen** (gewählt, [ADR 0002](../adr/0002-pin-notes-als-grundlage.md)) | Zettel, Editor, Screenshots und Erinnerungen sind da | Fremder Code, der erst aufgeräumt werden muss |
| Neu bauen mit der Technik von Builderr | Update-Weg fertig | Alles rund um die Zettel neu |
| Tabbin übernehmen | Leiste am Rand ist da | Nur Hauptmonitor, kein Docked, andere Technik |

Für Docked dient DeskNote Sidebar als Vorlage. Der Code ist sehr jung und wird deshalb zuerst geprüft.

## 7. Ablauf

0. **Klickbares Muster** für Sticky und Sidebar: [docs/muster/stufe-1](../muster/stufe-1/index.html). Freigegeben am 28.12.2026.
1. **M1 Grundlage:** Pin Notes übernommen und gekürzt, eigener Name, neue Speicherung, Updates, „Stickroom Test“. Dazu ein früher
   technischer Versuch für Docked, weil dort das größte Risiko liegt.
2. **M2 Sidebar:** alle vier Verhalten, Suche, Herausziehen, mehrere Monitore.
3. **M3 Alltag:** Trash, Templates, Erinnerungen, Backup, Aussehen, Start mit Windows.

Claude baut und prüft in der Cloud und auf Windows-Rechnern von GitHub. Am Ende jedes Meilensteins testet der Nutzer mit einer
Klickliste und merged selbst. Mehrere Monitore, Vollbild-Spiele und verschiedene Skalierungen kann voraussichtlich nur er prüfen.

## 8. Ausblick

- **Stufe 2, Verbindung zu Taskroom:** Free stickies abgleichen, Tasks als Sticky. Offen sind O12 bis O16 aus der Übergabe. Die Note
  einer Task ist in Taskroom reiner Text, Fettschrift und Screenshots passen dort nicht hinein.
- **Stufe 3, iPhone:** eigene Stickroom-App, die in LiveContainer läuft. Ein Widget geht dort nicht.
