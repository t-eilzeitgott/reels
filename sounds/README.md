# Sound-Plan (12. bis 18.12.2026)

Version 1.4.0. Jerome hat am 11.12.2026 den 6-Stunden-Job umgestellt: statt des Testreel-Plans in `trial/` jetzt neue Bänder-Videos mit den Sounds aus Studio 4.9 bis 4.11, im Layout der Beispielvideos vom 11.12., immer als Testreel.

- Uhrzeiten wie bisher: 02:41, 08:41, 14:41, 20:41 deutscher Zeit (Indien +4:30), vom 12.12. 02:41 bis 18.12. 20:41, 28 Videos. Am 19.12. um 02:41 kommt eine kurze Bilanz, danach schaltet sich die Aufgabe ab.
- Sounds reihum (jeder kommt dran, bevor einer zweimal läuft): Superbike, V8, Phonk, Luftpolsterfolie, Bullet, F1, Dhol, Tastatur, Turbo, Eis-Laser, 8-Bit, Münzen, Reißverschluss.
- Layout: kein Zähler oben, in der Befehlszeile „$ comment with a gif“, die Zahl erscheint bei jedem Treffer. Seit 1.1.0 (13.12., Jeromes Wunsch) endet jedes Video als perfekte Loop: Nach dem Ziel spult es zurück bis zum ersten Bild (Studio-Finale „loop“), keine Endcard mehr. Seit 1.2.0 (13.12.) springt die Kugel jedes Mal bis ganz nach oben, die Kamera folgt ihr, und große Treffer laufen in Zeitlupe. Seit 1.3.0 (13.12., „viel zu schnell“): nur bis 2048, 38 Sekunden, Zeitlupe 1,5×, damit Start und Flüge ruhig sind (Höchsttempo wie im 102k-Reel vom 9.12.). Normal „Can it reach 2048?“; jedes dritte Video „Will it touch the top?“ mit Decken-Schuss (256, 128 oder 512, abwechselnd als harter Schuss und als leichte Berührung).
- Farben: jedes Mal eine andere Palette, nie eine der letzten vier.
- Caption wie Jeromes Post vom 11.12.: „Comment with a Gif!“, „Play for Free: Link in Bio❤️“, dazu #satisfying #oddlysatisfying und drei Tags zum Sound.
- Immer Testreel (`graduation_strategy: SS_PERFORMANCE`). Lehnt Instagram ein Testreel ab, wird nichts als normales Reel gepostet; Jerome bekommt den Download-Link.
- Studio: Repo t-eilzeitgott/studio, Commit `aeaa5d4` (Studio 4.11.1).

Dateien: `plan.json` (alles Feste), `next.mjs <jetzt>` (Entscheidung eines Laufs), `render.mjs <decision> <studio.html> <out.mp4>`, `log.mjs`, `report.mjs` (`links` für die Messung, ohne Argument die Zahlen), `history.jsonl` und `stats.jsonl` entstehen im Betrieb. Der alte Plan in `trial/` bleibt unverändert liegen; seine Bilanz vom 13.12. entfällt.


## Seit 1.4.0 (13.12.)

Jerome: nah am viralen Video bleiben, aber darin herumprobieren und die Learnings mitnehmen. Jedes Video hat einen neuen Seed und einen neuen Hook: reihum aus „Can it reach 2048?“, „Wait for the last one“, „Watch till the end“ und „Will it touch the top?“ (mit Decken-Schuss), nie einer der letzten zwei. Jedes 4. Video (Nummer 6, 10, 14, …) läuft mit dem steigenden Piano (`bells`, der Klang von Day 9), die anderen mit den Motor-Sounds reihum. `report.mjs` zeigt Aufrufe je Sound und je Hook; jede Zeile in history.jsonl trägt die Plan-Version (`plan`), damit ruhige Videos ab 1.3.0 getrennt ausgewertet werden können.
