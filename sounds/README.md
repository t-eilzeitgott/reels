# Sound-Plan (12. bis 18.12.2026)

Version 1.5.0. Jerome hat am 11.12.2026 den 6-Stunden-Job umgestellt: statt des Testreel-Plans in `trial/` jetzt neue Bänder-Videos mit den Sounds aus Studio 4.9 bis 4.11, im Layout der Beispielvideos vom 11.12., immer als Testreel.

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


## Seit 1.5.0 (15.12.)

Jerome hat drei neue Sound-Ideen geschickt, alle als Testreel (Captions von ihm):

1. **Crystal Glass Piano** (`crystal`, Studio 4.12.0): Eis und Piano kombiniert. Jedes Band ein Glas-Chime mit weichem Piano-Ton, die Töne steigen im Block wie eine Combo in der Pentatonik; auf dem höchsten, letzten Rücksprung nur noch feines Eis-Knistern, der auflösende Akkord kommt nie (der Cut steckt im Ton, das Bild spult wie immer als Loop zurück). „Sofort“: lief am 15.12. um 19:44 als Extra-Testreel **X1**, zusätzlich zu den 28 (in history.jsonl mit `n: "X1"`).
2. **Rain Droplets + Low Piano** (`rain`): Wassertropfen in der Pentatonik, aber unregelmäßig und auf beliebigen Tönen, leises Regenbett, tiefes Piano nur bei den Verdopplungen. Am 16.12. um 08:41 (Platz 18, sonst Piano).
3. **Snow Crunch + Music Box** (`snow`): leises Schnee-Knirschen, sparsame Spieluhr; beim Decken-Schuss und auf dem letzten Rücksprung kommt das Knirschen näher und lauter und bricht kurz vor der Berührung ab. Am 16.12. um 14:41 (Platz 19), mit „Will it touch the top?“ und Decken-Schuss als „Schuss“.

`plan.json` legt die beiden Plätze unter `special` fest (Sound aus `new_sounds`, Wunschfarben Ozean bzw. Mond, wenn sie nicht unter den letzten vier waren). Damit „Will it touch the top?“ beim Schnee neu ist, nehmen die zwei Plätze davor diesen Hook nicht. Studio jetzt 4.13.0 (Commit in `plan.json`), dort klingen alle alten Sounds Byte für Byte wie in 4.11.1.


## Seit 1.6.0 (17.12.)

Jerome: V8 (#17, 16.12. 02:46) ist über Nacht als graduiertes Testreel auf rund 26.000 Views gesprungen (26 s Average watch time bei 38 s, 23,2 % Skip rate, fast nur Nicht-Follower), etwa fünfmal Eis-Laser (#11). Snow (#19) blieb an der üblichen Decke, der Day-19-Car-Edit (Testreel vom 16.12. 20:36) bei 9 s Average watch time (von 29 s) und 41,6 % Skip rate. Es trägt also der V8-Sound im normalen satisfying Loop, nicht das Auto-Thema.

Darum lief am 17.12. **sofort** (Jeromes Wunsch) das Extra-Testreel **X2**, zusätzlich zu den 28: exakt der 38-s-Loop von #17 (Seed 98979, Farben Koralle, „Can it reach 2048?“), keine Auto-Bilder, nur ein neuer Sound, **Idle to Redline** (`redline`, Studio 4.14.0 auf dem Branch `sounds-4.14`): Leerlauf am Anfang, Drehzahl und Tonhöhe steigen mit jeder Verdopplung, auf dem höchsten, letzten Rücksprung kurz vor dem Schaltpunkt ein Cut, keine Auflösung. Caption von Jerome (Tags `#v8 #carsound #enginesound #redline`). In 4.14.0 klingen alle alten Sounds Byte für Byte wie in 4.13.0, das Bild ist dasselbe; `plan.json` zeigt deshalb jetzt auf 4.14.0.

Gemessen wird X2 gegen V8 (#17) und Day 19 nach Average watch time und Skip rate, nicht nur nach Views: Day 19 steht in `plan.json` unter `extra_links` und wird bei jeder Messung mitgemessen (`n: "D19"`), `report.mjs` zeigt den Vergleich unter `compare` (Werte nach etwa 24 h, die letzte Messung und Jeromes Zahlen vom 17.12.), dazu je Sound und je Hook jetzt auch mittlere Watch time und Skip rate.
