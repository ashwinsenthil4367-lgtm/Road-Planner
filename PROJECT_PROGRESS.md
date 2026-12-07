# PROJECT_PROGRESS – G0094 Road Planner (2D Strategy, Medium)

1. **Project:** G0094 – Road Planner. Build roads connecting settlements at minimal cost.
2. **Requirements:** HTML5/CSS3/JS + Canvas, no dependencies; mouse road building; cost by length (length/8, rounded); total cost + budget HUD; connectivity check; valid/invalid feedback; score; timer; win/lose; restart/next; exactly 4 levels (L1 basics; L2 shifting geometry + timer; L3 larger map, limited budget, obstacles; L4 combined with obstacles + time limit).
3. **Completed:** everything above; start/level-select/help/pause/complete/game-over/final screens; Kruskal MST gives the cheapest possible cost (used for budgets, stars, hints); demolish-for-refund; synthesized sounds; localStorage unlocks.
4. **Partially completed:** none.
5. **Not implemented:** none required.
6. **Levels:** L1 5 settlements, budget 1.4× optimal, no timer. L2 6 settlements, 90s, two settlements shift every 20s (roads that become illegal are destroyed), budget 1.25×. L3 8 settlements, 3 lakes, budget 1.1× hard cap, 3 failed checks allowed. L4 9 settlements, 2 lakes, one shifting settlement, 120s, budget 1.2× hard cap. All implemented.
7. **Structure:** `index.html`, `style.css`, `core.js` (pure logic + level data), `game.js` (UI/render/input), `test.js` (Node checks), `README.md`, `PROJECT_PROGRESS.md` (this file).
8. **Tech:** HTML5 Canvas, vanilla JS, WebAudio, CSS3.
9. **Known issues:** `node test.js` passes (all levels/states connectable) and game.js loads headlessly with stubbed DOM, but the game was NOT played in a real browser in the authoring session. Verify mouse play on all levels.
10. **Next steps:** play all four levels; tune `factor`, `time`, `SHIFT_EVERY` in `core.js` if too easy/hard.
