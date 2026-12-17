# PROJECT_PROGRESS – G0094 Road Planner

## Project goal
Build a browser-based 2D strategy puzzle in which players connect every settlement with roads while keeping the total construction cost within the level budget.

## Requirements and implementation
- HTML5, CSS3, JavaScript and Canvas; no external runtime dependencies.
- Click/tap two settlements to build a road; click an existing road to demolish it for a refund.
- Road cost is based on length divided by eight and rounded.
- Live cost, budget, connectivity, score, timer and remaining-check information.
- Obstacle and settlement collision checks, with green/red road previews.
- Four levels with increasing complexity, shifting settlements, lakes, time limits and budget restrictions.
- Start, level-select, help, pause, completion, game-over and final screens.
- WebAudio sound effects and localStorage level unlocking.

## Recent improvements
- Added page description and browser theme metadata.
- Added a labelled, keyboard-focusable canvas and fallback text for browsers without Canvas support.
- Improved small-screen controls, focus visibility, touch target sizing and reduced-motion handling.
- Centralized road validation so the preview and road-building action use the same rules.
- Active gameplay now pauses when the browser tab becomes hidden.
- Added a 20-action undo history for road construction and demolition, with a Ctrl+Z shortcut.
- Added a sound toggle with a remembered preference and persistent best-score tracking.
- Added reusable network summary and star-rating helpers.
- Expanded automated core-logic tests for connectivity, costs, obstacles, duplicate roads, invalid selections and budget limits.

## Level overview
| Level | Name | Settlements | Special rules |
|---|---|---:|---|
| 1 | First Roads | 5 | Introductory layout, no timer |
| 2 | Shifting Ground | 6 | 90-second timer; two settlements shift every 20 seconds |
| 3 | Tight Budget | 8 | Three lakes, strict budget and three failed checks |
| 4 | Master Planner | 9 | Two lakes, shifting settlement, 120-second timer and strict budget |

## Project files
- `index.html` – page structure, controls and canvas
- `style.css` – layout, responsive behavior and visual states
- `core.js` – level data, road rules, costs, connectivity and minimum spanning tree logic
- `game.js` – screens, input, updates, rendering and audio
- `test.js` – Node.js checks for core game logic
- `README.md` – setup, controls and project documentation

## Validation status
- Automated core tests: run with `node test.js` (must pass after changes).
- JavaScript syntax: run `node --check core.js` and `node --check game.js`.
- Browser playtesting: still required. Test mouse/touch road building, demolition, all four levels, shifting layouts, pause/resume, tab-switch auto-pause, win/lose states and mobile layout.
- The project has not been declared fully browser-tested by this update.

## Suggested next steps
1. Run the automated tests and syntax checks.
2. Open `index.html` in a modern browser and play all four levels.
3. Verify that returning to a hidden tab leaves the game paused until Resume is selected.
4. Record and fix any issues found during manual testing.
