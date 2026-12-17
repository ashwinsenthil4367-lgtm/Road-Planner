
# Road Planner (G0094)

A single-screen 2D strategy puzzle game built with HTML5 Canvas. Connect every settlement with roads while spending as little as possible. Runs entirely in the browser, with no frameworks, backend or build step.

## Features

- Mouse-driven road building with a live green/red preview showing whether a road is allowed and what it costs.
- Simple, consistent cost system: road length ÷ 8, rounded.
- Obstacles (lakes) that roads cannot cross, and roads cannot pass through other settlements.
- Demolish any road for a full refund, and undo the most recent road build or demolition (up to 20 actions).
- Live HUD: total cost, budget, linked settlements, score, countdown timer and remaining checks.
- Four levels with increasing challenge, including shifting map geometry and hard budget caps.
- Cheapest-possible network calculated with Kruskal's minimum spanning tree algorithm, used to set budgets and award stars.
- Start screen, level select, how-to-play, pause, level complete, game over and final screens.
- Synthesized sound effects (WebAudio), with an in-game sound toggle that remembers your preference.
- Level progress, best score and sound preference saved in the browser (localStorage).
- Responsive canvas that scales to the window, with mouse and touch input.
- Accessible page metadata, labelled game canvas, keyboard focus styles and a canvas fallback message.
- Automatic pause when the browser tab is hidden, helping prevent timed levels from running unseen.
- Shared road validation keeps the live preview and actual build rules consistent.

## Levels

| # | Name | Settlements | Obstacles | Timer | Budget | Special rule |
|---|------|-------------|-----------|-------|--------|--------------|
| 1 | First Roads | 5 | None | None | 1.4× cheapest | Learn how costs work |
| 2 | Shifting Ground | 6 | None | 90 s | 1.25× cheapest | Two settlements move every 20 s; roads that become illegal are destroyed |
| 3 | Tight Budget | 8 | 3 lakes | None | 1.1× cheapest (hard cap) | Roads that exceed the budget cannot be built; 3 failed checks allowed |
| 4 | Master Planner | 9 | 2 lakes | 120 s | 1.2× cheapest (hard cap) | Combines shifting geometry, obstacles, timer and budget cap |

## How to play

1. Click a settlement, then click another to build a road between them.
2. Watch the preview line: green means the road is allowed, red means it is blocked or over budget.
3. Click an existing road to demolish it and get its cost back.
4. When every settlement is linked, press **Check network**. You win if the total cost is within the budget.
5. On timed levels, finish before the clock runs out. On shifting levels, a warning appears a few seconds before the ground moves.

### Controls

| Input | Action |
|-------|--------|
| Click settlement, then another | Build a road |
| Click a road | Demolish it (refund) |
| Right-click / Esc | Clear selection |
| Browser tab becomes hidden | Automatically pauses an active game |
| Enter / Check network button | Check the network |
| P | Pause / resume |
| Ctrl+Z | Undo the most recent road action |
| R | Restart level |

## Scoring

- Level bonus: 1000 + 15 × (budget − cost) + 5 × seconds left (timed levels) + 500 if your network is as cheap as possible.
- Failed check (not connected, or over budget): −50 points.
- Stars: ★★★ at the cheapest cost, ★★ within 10% of it, ★ otherwise.

## Run locally

No installation is required.

1. Download or clone the repository.
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

Optionally, serve it with any static server, for example `python3 -m http.server`, then open `http://localhost:8000`.

### Run the logic tests

Requires Node.js:

```bash
node test.js
```

This verifies that every level (including shifted layouts) can be fully connected, budgets cover the calculated minimum, and road cost, connectivity, obstacle blocking, duplicate-road prevention, invalid selections and budget limits behave as expected. It does not replace manual browser testing.

## Project structure

```text
road-planner/
├── index.html            Page shell, canvas and top buttons
├── style.css             Layout and theme
├── core.js               Pure logic: level data, costs, obstacle checks, MST
├── game.js               Screens, input, update loop, rendering, audio
├── test.js               Node sanity tests for core.js
├── README.md
└── PROJECT_PROGRESS.md   Development status and notes
```

## Tech stack

HTML5, CSS3, vanilla JavaScript, Canvas 2D API, WebAudio API.

## Tuning the difficulty

All level settings live in the `LEVELS` array in `core.js`:

- `factor`: budget as a multiple of the cheapest possible network.
- `time`: countdown in seconds (0 means no timer).
- `cap`: whether building beyond the budget is blocked.
- `tries`: number of failed checks allowed (0 means unlimited).
- `shift` and node `alt` positions: which settlements move.
- `SHIFT_EVERY`: seconds between shifts.

## License

No license has been specified yet. Add a license before redistributing the project under explicit reuse terms.
