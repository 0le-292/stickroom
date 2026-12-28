# Versuch: feste Sidebar (Docked)

Stand: 28.12.2026. Gelaufen auf einem Windows-Rechner von GitHub,
[Lauf 52385266323](https://github.com/0le-292/stickroom/actions/runs/52385266323). **Ergebnis: Der Weg trägt.**

Geprüft wurde ein leeres Fenster als Sidebar neben einem echten maximierten Fenster. Der Bildschirm war 1024 × 768 groß, davon
sind 720 Punkte Höhe frei, der Rest ist die Taskleiste.

| Schritt | Ergebnis |
|---|---|
| Rechts andocken, 360 breit | Maximiertes Fenster schrumpft von 1024 auf 664 |
| Auf 280 verkleinern | Freier Platz folgt |
| Nach links wechseln | Freier Platz beginnt bei 280 |
| Zuklappen | Das maximierte Fenster bekommt die volle Breite zurück |
| Wieder andocken | geht |
| Programm im angedockten Zustand hart beenden | Der Platz ist nach 2 Sekunden wieder frei |

**Noch nicht geprüft:** mehrere Monitore, andere Skalierung als 100 %, Vollbild-Programme, Ziehen am Rand mit der Maus,
verschobene Taskleiste. Mehrere Monitore und Vollbild-Spiele prüft der Nutzer in der Abnahme von M2.

Der Code steckt in `src-tauri/src/docked.rs`, übernommen aus DeskNote Sidebar. Er wird bis M2 nur für diesen Versuch gebaut.
