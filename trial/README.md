# Testreel-Plan (5. bis 12.12.2026)

Version 1.6.0. Jerome hat am 5.12.2026 bestellt: sieben Tage lang alle sechs Stunden ein Testreel aus dem Talfahrt Studio auf @talfahrt.dev, pro Tag zwei Bänder-Videos und zwei andere Szenen, über die Zeit auf Aufrufe optimiert. Dazu kommt ein Bänder-Video vorab am 5.12. um 20:41 als Generalprobe (Slot 0). Das sind 29 Videos.

Der Plan zum Lesen steht im Dokument „Instagram: 7-Tage-Plan mit Testreels (6.–12.12.)“: https://claude.ai/artifact/S2thCtkz9376aCg6QTxN3r

## Was wann läuft

- Uhrzeiten (deutsche Zeit): 02:41, 08:41, 14:41 und 20:41. In Indien ist das 07:11, 13:11, 19:11 und 01:11.
- Am 6., 8., 10. und 12.12. laufen um 02:41 und 14:41 Bänder und um 08:41 und 20:41 andere Szenen, am 7., 9. und 11.12. umgekehrt. So lassen sich Uhrzeit und Inhalt in der Auswertung trennen.
- Bänder: jeden Tag ein Video nach dem Stammrezept und ein Test, der eine Sache daran ändert. Start-Stammrezept ist `regen47` (Regenbogen-Remix mit Look und Klang vom 2.12., also ohne Wellen und mit dem hellen Klang, gerendert im Studio 4.7.0).
- Tests in dieser Reihenfolge: Rezept vom 25.11. aus Studio 3.3 (`retro33`), weicher Klang und Wellen (`soft`), Frage im Bild (`hook`), Schleife ohne Endcard (`loop`), 20 Sekunden (`short`), Durchbruch-Finale (`durchbruch`), Bitte ums Teilen in der Caption (`share`).
- Andere Szenen: Schmiede, Passt, Mond, Kettenreaktion, Teilen, Sortieren, Tore (30 s), Stanze, Pendelwelle, Revier. Ab Mittwoch läuft jeden Tag zusätzlich die bis dahin beste andere Szene in neuer Fassung. Ersatzszenen: Ring-Flucht, Ecken, Domino.
- Alle Testreels gehen mit `graduation_strategy: SS_PERFORMANCE` raus: Instagram zeigt ein Testreel von selbst allen, wenn es gut läuft (Jeromes Wahl).

## Regeln

Maßstab sind die Aufrufe nach 24 Stunden (der Messpunkt, der am nächsten an 24 Stunden liegt und mindestens 20 Stunden alt ist). Testreels werden nur mit Testreels verglichen.

1. Jeder Lauf misst alle Videos des Plans und hängt die Werte an `stats.jsonl` an.
2. Stammrezept ist das Bänder-Rezept mit den meisten Aufrufen im Schnitt seiner Läufe. Liegen die zwei besten weniger als 20 % auseinander, gewinnt das mit dem geringeren Absprung.
3. Ein Test ist das aktuelle Stammrezept plus eine Änderung. Gewinnt er, bleibt die Änderung im Stammrezept. Braucht eine Änderung Studio 4.7 und das Stammrezept ist `retro33`, läuft der Test als `retro47` (dasselbe Rezept im Studio 4.7).
4. Die beste andere Szene (Schnitt ihrer Läufe) bekommt die Plätze mit `role: best`. Eine Szene mit unter 3.000 Aufrufen und über 28 % Absprung läuft nicht noch einmal. Schafft keine die Hürde, kommt eine Ersatzszene.
5. Ein Testreel mit über 300.000 Aufrufen innerhalb eines Tages bekommt auf den nächsten zwei Plätzen derselben Art einen frischen Lauf seines Rezepts. Was dort geplant war, entfällt. Ein solcher Lauf löst selbst kein weiteres Nachlegen aus.
6. Am 8.12. um 20:41 wird einmal entschieden: Liegen die Bänder-Testreels im Schnitt unter 27.000 Aufrufen (die Hälfte des Medians von rund 54.000 der normalen Bänder-Reels vom 24.11. bis 5.12.), geht das Stammrezept ab dann als normales Reel raus. Die Entscheidung steht in `state.json`.
7. Lehnt Instagram ein Testreel ab (Limit erreicht oder unter 200 Follower), geht ein Bänder-Video als normales Reel raus, eine andere Szene entfällt.
8. Jede neue Fassung bekommt einen neuen Seed. Bänder tragen die Farben des Tages (`plan.json` → `band_palettes`), damit sich Stammrezept und Test eines Tages nur in der getesteten Sache unterscheiden. Andere Szenen wechseln ab dem zweiten Lauf die Farben, die Szenen mit dem glühenden Werkstück wechseln zwischen Glut und Plasma.
9. Am 13.12. um 20:41 kommt die Bilanz (`report.mjs`), danach schaltet sich die geplante Aufgabe ab.

Die Testreels tragen kein „DAY n“ (vier Videos am Tag passen nicht zu einem Tageszähler). Bänder-Videos aus Studio 4.7 enden mit der slicer-Endcard, außer beim Schleifen-Test. Studio 3.3 kennt keine Endcard.

## Dateien

- `plan.json`: die 29 Slots, die Änderungen der Tests (`mods`), Farben und die Grenzwerte der Regeln.
- `variants.json`: die drei Bänder-Grundrezepte und die anderen Szenen, jeweils mit Studio-Vorlage, Einstellungen und Caption-Teilen.
- `next.mjs <jetzt>`: entscheidet, was der Lauf postet (Slot, Rezept, Einstellungen, Seed, Caption, Testreel oder normales Reel, Begründung). `next.mjs links` gibt die geposteten Reels für die Messung aus.
- `render.sh <decision.json> <studio.html> <out.mp4>`: rendert genau diese Entscheidung.
- `log.mjs`: schreibt das Ergebnis eines Laufs nach `history.jsonl`.
- `report.mjs`: Zahlen für die Bilanz.
- `history.jsonl`, `stats.jsonl`, `state.json`: entstehen im Betrieb.

`render.mjs` im Hauptordner kann seit 1.6.0 eine andere Variantendatei lesen (`VARIANTS_FILE`), zusätzliche Einstellungen annehmen (`EXTRA`) und die slicer-Endcard abschalten (`"endcard": false`; das Studio verwirft diesen Schlüssel in `set()`, deshalb wird er direkt vor dem Export in den Zustand geschrieben).

## Studio-Quellen

- Studio 4.7.0: Artefakt `07821942-2b18-48f1-9c9b-304d6e3dce11`, sha256 `efd7dc6aee029bf0b104cd6021227640e0698b32476ff8cd70abb67e9c06a299` (dieselbe Datei wie im Repo t-eilzeitgott/studio, Commit `7f7a4eb`).
- Studio 3.3: Artefakt `e9925525-c709-464f-8de1-1c1ce1a1c3e0`, sha256 `5c7d34304c0cf8dc2de339acdc5e63c97dd705536421afdb59b21206d57f75d8`.

## Was sonst gilt

- Der bisherige Tagespost (geplante Aufgabe `trig_01525umP5oRpLjfiUzGLNXX9`, normales Reel um 09:41) pausiert, solange der Plan läuft. Die Auswertung des Indien-Tests vom 9.12. entfällt, die Bilanz am 13.12. ersetzt sie.
- Ausgangslage am 5.12.2026: 205 Follower, bestes Reel 251.420 Aufrufe (24.11.). Die ersten zwei Testreels vom 5.12. um 00:21 stehen in `../extra.jsonl` und gehören nicht zum Plan.
