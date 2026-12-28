# Stickroom – Hinweise für Coding-Agenten

Zettel für den Windows-Desktop, für genau einen Nutzer. Kernversprechen: schnell etwas notieren, wiederfinden und nie
verlieren. Läuft vollständig ohne Taskroom (`0le-292/taskroom`), die Verbindung dorthin ist freiwillig und kommt erst in Stufe 2.

## Zuerst lesen

1. [docs/ROADMAP.md](docs/ROADMAP.md): Stand und nächster Schritt.
2. [GLOSSARY.md](GLOSSARY.md): verbindliche Begriffe. „Note“ ist in Taskroom vergeben, hier heißt es Sticky. Der übernommene Code
   sagt an vielen Stellen noch „note“; wer eine Stelle ohnehin umbaut, benennt sie um.
3. [docs/specs/stufe-1.md](docs/specs/stufe-1.md) und [docs/adr/](docs/adr/). Nicht still davon abweichen.
4. [docs/muster/stufe-1/index.html](docs/muster/stufe-1/index.html): das freigegebene Aussehen und Verhalten.

## Der Nutzer

- Fachinformatiker Systemintegration, liest keinen Code. Einfach erklären, auf Deutsch, kritisch widersprechen, nachfragen statt raten.
- Testet am Ende eines Abschnitts mit einer Klickliste und merged selbst.

## Regeln

- Oberfläche Englisch, Doku Deutsch, Code Englisch. Sichtbare Texte nur in `src/store/i18n.ts` und im Tray-Menü (`src-tauri/src/tray.rs`).
- Datum und Uhrzeit deutsch: `28.12.2026`, 24 Stunden.
- Keine toten Knöpfe.
- **Test-first** bei allem, was Stickies verlieren, verdoppeln oder überschreiben kann.
- **Kein neuer Internetzugriff** ohne Entscheidung des Nutzers. `scripts/check-network.mjs` prüft das. Ändert sich, was gespeichert
  oder gesendet wird, kommt es in [docs/was-stickroom-macht.md](docs/was-stickroom-macht.md).
- Das Repo ist öffentlich: keine Zugangsdaten, keine privaten Pfade, keine echten Stickies.

## Arbeitsweise

- Ein Abschnitt ist ein Branch (`m1`, `m2`, …) und am Ende ein Pull Request nach `main`. **Merge macht nur der Nutzer.** Nie auf `main`
  committen, kein Force-Push.
- Eine rote Prüfung wird nie still wiederholt: Ursache klären und nennen.

## Technik

- `src/`: React 19, TypeScript, Vite, CodeMirror. Ein Sticky ist gespeichertes Markdown.
- `src-tauri/`: Tauri 2 in Rust. Nur Windows. Unter Linux gehen `cargo check` und `cargo test` (braucht `libwebkit2gtk-4.1-dev`).
- `npm run dev` zeigt die Oberfläche im Browser mit nachgestelltem Kern: `/?view=list` und `/?noteId=todo`.
- Windows-Verhalten prüfen nur die Läufe auf GitHub.
