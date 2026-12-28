# Was Stickroom macht

Stand: 28.12.2026, Zwischenstand von M1. In Alltagssprache, ohne Code.

## Was gespeichert wird

- **Texte, Farben, Größe und Platz** aller Stickies sowie Erinnerungen in einer Datei: `notes.json`.
- **Eingefügte Screenshots** als einzelne Bilder im Ordner `images` daneben.
- **Einstellungen** in `settings.json`.

Alles liegt nur auf dem PC, im Ordner `%APPDATA%\ole292\Stickroom\data`. Beim Speichern bleibt die vorige Fassung als `.bak`
erhalten. Eine beschädigte Datei wird beiseitegelegt und nicht überschrieben.

Kopiert man aus einem Sticky, legt Stickroom die Bilder kurz im Temp-Ordner von Windows ab und räumt sie nach einem Tag weg.

## Was ins Internet geht

**Zurzeit nichts.** Später kommt genau ein Zugriff dazu: die Suche nach neuen Versionen bei GitHub. Eine automatische Prüfung
(`scripts/check-network.mjs`) schlägt an, wenn ein anderer dazukommt. Sie durchsucht den eigenen Code und die Fremdbausteine
nach bekannten Netzwerk-Bausteinen. Ein Beweis ist das nicht, aber ein gutes Warnsignal.

## Was sonst noch passiert

- Ein Symbol neben der Uhr. Stickroom läuft, bis man dort „Quit“ wählt.
- „Start with Windows“ ist aus, bis man es einschaltet.
- Alle 10 Sekunden schaut Stickroom nach fälligen Erinnerungen.
- Keine Tastenkürzel, die außerhalb von Stickroom gelten. Keine Nutzungsdaten, kein Konto.
