# 0001 Eigenes Programm statt Teil von Taskroom

Stand: 28.12.2026

Die Stickies sind ein eigenständiges Windows-Programm mit eigenem Repo. Es ist vollständig ohne Taskroom nutzbar;
die Verbindung zu Taskroom ist freiwillig.

## Warum

Das Programm soll freier Raum für schnelle Notizen zu beliebigen Themen sein, nicht nur für Aufgaben. Eine Web-App
kann außerdem keine beliebig vielen Fenster frei auf dem Bildschirm platzieren und über anderen Programmen halten.

## Verworfen

- **Teil der Taskroom-Web-App:** Im Browser gibt es nur ein Fenster je Tab, das immer oben bleibt. Seine Position lässt
  sich nicht setzen, und es schließt mit dem Browserfenster.
- **Hülle um Taskroom, wie bei der iPhone-App:** Sie wäre ohne Taskroom nicht nutzbar.

## Folgen

- Stickies werden zuerst nur lokal gespeichert. Ein Abgleich zwischen Geräten ist ein eigener, späterer Schritt.
- Regeln für Tasks prüft weiterhin nur der Taskroom-Server. Das Programm baut sie nicht nach.
