# 0002 Pin Notes als Grundlage

Stand: 28.12.2026

Stickroom entsteht aus dem Code von Pin Notes (Version 1.4.0, Stand `4c7d864`, MIT-Lizenz). Er wird einmalig in das eigene
Repo übernommen und danach unabhängig weiterentwickelt. Alles, was Stickroom nicht braucht, wird entfernt.

## Warum

Zettel als eigene Fenster, Pin, Editor, eingefügte Screenshots, Erinnerungen und sicheres Speichern sind dort vorhanden und
teilweise mit Tests abgesichert. Die Oberfläche nutzt React wie Taskroom.

## Verworfen

- **Neu bauen mit der Technik von Builderr (Electron):** Der Update-Weg wäre fertig, aber alles rund um die Zettel müsste neu
  entstehen.
- **Tabbin als Grundlage:** Die Leiste am Rand ist dort schon da, aber nur auf dem Hauptmonitor und ohne eine Variante, bei der
  andere Fenster zur Seite rücken.

## Folgen

- Der Lizenztext von Pin Notes bleibt im Repo. Das gilt auch für übernommene Teile von DeskNote Sidebar.
- Verbesserungen am Original kommen nicht von selbst an.
- Update-Adresse und Release-Automatik des Originals werden ersetzt, bevor die erste Version entsteht.
