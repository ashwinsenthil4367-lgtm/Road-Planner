import { Renderer } from './renderer.js';
import { SettlementManager } from './settlements.js';
import { GameState, calculateRoadCost } from './gameState.js';
import { ObstacleManager } from './obstacles.js';
import { analyzeNetwork } from './network.js';
import {
  calculateKruskalMST,
  calculateNetworkEfficiency,
  calculateRecommendedBudget,
} from './mst.js';
import { LEVELS, getLevelById, unlockLevel } from './levels.js';
import {
  calculateScoreAndStars,
  saveLevelProgress,
  applySavedProgress,
} from './progress.js';
import { soundEffects } from './audio.js';

const gameContainer = document.getElementById('game-container');
const screenMenu = document.getElementById('screen-menu');
const screenLevels = document.getElementById('screen-levels');
const screenHowTo = document.getElementById('screen-howto');
const screenWin = document.getElementById('screen-win');
const screenGameOver = document.getElementById('screen-gameover');
const winTitle = document.getElementById('win-title');
const winMessage = document.getElementById('win-message');
const gameoverMessage = document.getElementById('gameover-message');
const btnNextLevel = document.getElementById('btn-next-level');
const btnWinReplay = document.getElementById('btn-win-replay');
const btnWinMenu = document.getElementById('btn-win-menu');
const btnGameOverRetry = document.getElementById('btn-gameover-retry');
const btnGameOverMenu = document.getElementById('btn-gameover-menu');
const btnStartGame = document.getElementById('btn-start-game');
const btnLevelSelect = document.getElementById('btn-level-select');
const btnHowToPlay = document.getElementById('btn-how-to-play');
const btnLevelsBack = document.getElementById('btn-levels-back');
const btnHowToBack = document.getElementById('btn-howto-back');
const howtoTabs = document.querySelectorAll('.howto-tab');
const howtoVisual = document.getElementById('howto-visual');
const howtoTopicTitle = document.getElementById('howto-topic-title');
const howtoTopicText = document.getElementById('howto-topic-text');
const btnMenu = document.getElementById('btn-menu');
const btnPause = document.getElementById('btn-pause');
const btnRestart = document.getElementById('btn-restart');
const levelGrid = document.getElementById('level-grid');
const canvas = document.getElementById('game-canvas');
const hud = document.getElementById('hud');
const statusText = document.getElementById('status-text');
const statLevel = document.getElementById('stat-level');
const statTimer = document.getElementById('stat-timer');
const statBudget = document.getElementById('stat-budget');
const statExpenditure = document.getElementById('stat-expenditure');
const statRoads = document.getElementById('stat-roads');
const statConnections = document.getElementById('stat-connections');
const statNetwork = document.getElementById('stat-network');
const statOptimal = document.getElementById('stat-optimal');
const statEfficiency = document.getElementById('stat-efficiency');
const toolButtons = document.querySelectorAll('.btn-tool');
const btnCheckNetwork = document.getElementById('btn-check-network');
const btnUndo = document.getElementById('btn-undo');
const btnClear = document.getElementById('btn-clear');

let activeTool = 'road';
let renderer = null;
let settlementManager = null;
let obstacleManager = null;
let gameState = null;
let levelMST = null;
let cursorPos = null;
let elapsedSeconds = 0;
let timerIntervalId = null;
let shiftStep = 0;
let failedChecks = 0;
let maxFailedChecks = null;
let levelFailed = false;
let isPaused = false;
let renderSceneCallback = null;

const HOWTO_TOPICS = {
  selection: {
    title: 'Settlement Selection',
    text: 'Click any circular settlement to select it. A yellow ring highlights your starting point so you can see where your next road begins.',
    visual: `
      <svg width="180" height="56" viewBox="0 0 180 56">
        <circle cx="50" cy="28" r="18" fill="none" stroke="#facc15" stroke-width="3" />
        <circle cx="50" cy="28" r="13" fill="#38bdf8" />
        <text x="50" y="32" text-anchor="middle" fill="#0f131a" font-size="12" font-weight="700">A</text>
        <circle cx="130" cy="28" r="13" fill="#22c55e" />
        <text x="130" y="32" text-anchor="middle" fill="#0f131a" font-size="12" font-weight="700">B</text>
      </svg>
    `,
  },
  building: {
    title: 'Road Construction',
    text: 'With Build Road active, move your cursor to another settlement. A green dashed preview means the road is valid; click to build it.',
    visual: `
      <svg width="180" height="56" viewBox="0 0 180 56">
        <line x1="50" y1="28" x2="130" y2="28" stroke="#22c55e" stroke-width="4" stroke-dasharray="6 4" />
        <circle cx="50" cy="28" r="13" fill="#38bdf8" />
        <text x="50" y="32" text-anchor="middle" fill="#0f131a" font-size="12" font-weight="700">A</text>
        <circle cx="130" cy="28" r="13" fill="#22c55e" />
        <text x="130" y="32" text-anchor="middle" fill="#0f131a" font-size="12" font-weight="700">B</text>
      </svg>
    `,
  },
  demolition: {
    title: 'Demolition & Refunds',
    text: 'Select Bulldoze and click any existing road to remove it. You receive 100% of its construction cost back into your remaining funds.',
    visual: `
      <svg width="180" height="56" viewBox="0 0 180 56">
        <line x1="40" y1="28" x2="140" y2="28" stroke="#ef4444" stroke-width="4" stroke-dasharray="4 4" />
        <rect x="66" y="16" width="48" height="22" rx="4" fill="#0f131a" stroke="#22c55e" />
        <text x="90" y="31" text-anchor="middle" fill="#22c55e" font-size="11" font-weight="700">+$25</text>
      </svg>
    `,
  },
  costs: {
    title: 'Construction Costs',
    text: 'Longer roads cost more! Road cost equals the distance divided by 8 (rounded). Watch your Remaining Funds in the right panel.',
    visual: `
      <svg width="180" height="56" viewBox="0 0 180 56">
        <line x1="40" y1="28" x2="140" y2="28" stroke="#94a3b8" stroke-width="4" />
        <rect x="70" y="17" width="40" height="22" rx="4" fill="#0f131a" stroke="#475569" />
        <text x="90" y="32" text-anchor="middle" fill="#facc15" font-size="11" font-weight="700">$30</text>
      </svg>
    `,
  },
  obstacles: {
    title: 'Lakes & Obstacles',
    text: 'Roads cannot pass through blue lakes or rocky obstacles. If a preview turns red, choose a different route around the obstacle.',
    visual: `
      <svg width="180" height="56" viewBox="0 0 180 56">
        <line x1="35" y1="28" x2="145" y2="28" stroke="#ef4444" stroke-width="4" stroke-dasharray="5 4" />
        <circle cx="90" cy="28" r="16" fill="rgba(2,132,199,0.55)" stroke="#38bdf8" stroke-width="2" />
        <circle cx="35" cy="28" r="11" fill="#38bdf8" />
        <circle cx="145" cy="28" r="11" fill="#22c55e" />
      </svg>
    `,
  },
  winning: {
    title: 'Winning Conditions',
    text: 'Connect every settlement into one network before time runs out or you exceed your budget. Try to match the Optimal Cost!',
    visual: `
      <svg width="180" height="56" viewBox="0 0 180 56">
        <line x1="40" y1="28" x2="90" y2="28" stroke="#22c55e" stroke-width="4" />
        <line x1="90" y1="28" x2="140" y2="28" stroke="#22c55e" stroke-width="4" />
        <circle cx="40" cy="28" r="10" fill="#38bdf8" />
        <circle cx="90" cy="28" r="10" fill="#22c55e" />
        <circle cx="140" cy="28" r="10" fill="#f59e0b" />
      </svg>
    `,
  },
};

function selectHowToTopic(topicKey) {
  const topic = HOWTO_TOPICS[topicKey];
  if (!topic) return;

  howtoTabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.topic === topicKey);
  });
  if (howtoVisual) howtoVisual.innerHTML = topic.visual;
  if (howtoTopicTitle) howtoTopicTitle.textContent = topic.title;
  if (howtoTopicText) howtoTopicText.textContent = topic.text;
}

function showScreen(targetScreen) {
  [screenMenu, screenLevels, screenHowTo, screenWin, screenGameOver, gameContainer].forEach(
    (screen) => {
      if (screen) {
        screen.classList.toggle('active', screen === targetScreen);
      }
    }
  );
}

function triggerLevelWin(network, totalExpenditure) {
  if (timerIntervalId !== null) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  renderer.stop();

  const currentLevel = gameState.getLevel();
  const levelConfig = getLevelById(currentLevel);
  const isFinal = currentLevel === LEVELS.length;
  const efficiency = calculateNetworkEfficiency(
    totalExpenditure,
    levelMST.minCost,
    network.isFullyConnected
  );
  const remainingTime =
    levelConfig.timeLimit != null ? Math.max(0, levelConfig.timeLimit - elapsedSeconds) : 0;

  const { score, stars } = calculateScoreAndStars({
    efficiency,
    remainingBudget: gameState.getBudget(),
    totalBudget: gameState.initialBudget,
    remainingTime,
    timeLimit: levelConfig.timeLimit ?? 0,
  });

  saveLevelProgress(currentLevel, { score, stars }, isFinal ? null : currentLevel + 1);
  if (!isFinal) {
    unlockLevel(currentLevel + 1);
  }
  applySavedProgress(LEVELS);
  renderLevelGrid();

  const starDisplay = '★'.repeat(stars) + '☆'.repeat(3 - stars);

  if (winTitle) {
    winTitle.textContent = isFinal ? 'Master Planner Complete!' : `Level ${currentLevel} Complete!`;
  }
  if (winMessage) {
    const effText = efficiency !== null ? ` (${efficiency}% efficiency)` : '';
    winMessage.textContent = isFinal
      ? `${starDisplay} | Score: ${score} — You conquered all levels! Total expenditure: $${totalExpenditure}${effText}.`
      : `${starDisplay} | Score: ${score} — All ${network.totalSettlements} settlements connected for $${totalExpenditure}${effText}.`;
  }
  if (btnNextLevel) {
    btnNextLevel.style.display = isFinal ? 'none' : 'block';
  }

  soundEffects.playWin();
  showScreen(screenWin);
}

function triggerGameOver(reason) {
  levelFailed = true;
  if (timerIntervalId !== null) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  renderer.stop();
  if (gameoverMessage) {
    gameoverMessage.textContent = reason;
  }
  showScreen(screenGameOver);
}

function renderLevelGrid() {
  if (!levelGrid) return;
  levelGrid.innerHTML = '';

  LEVELS.forEach((lvl) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn level-card${lvl.unlocked ? '' : ' locked'}`;
    btn.disabled = !lvl.unlocked;
    const starsText = lvl.bestStars
      ? ` (${'★'.repeat(lvl.bestStars)}${'☆'.repeat(3 - lvl.bestStars)})`
      : '';
    btn.innerHTML = `
      <div class="level-info">
        <span class="level-num">Level ${lvl.id}: ${lvl.name}${starsText}</span>
        <span class="level-desc">${lvl.description}</span>
      </div>
      <span class="level-badge">${lvl.unlocked ? 'Unlocked' : 'Locked'}</span>
    `;
    if (lvl.unlocked) {
      btn.addEventListener('click', () => startLevel(lvl.id));
    }
    levelGrid.appendChild(btn);
  });
}

function startLevel(levelNumber = 1) {
  const levelConfig = getLevelById(levelNumber);
  if (!levelConfig.unlocked) return;

  settlementManager = new SettlementManager(levelConfig.settlements);
  obstacleManager = new ObstacleManager(levelConfig.obstacles);
  levelMST = calculateKruskalMST(
    settlementManager.getAll(),
    renderer.cellSize,
    obstacleManager
  );

  gameState.setLevel(levelConfig.id);
  gameState.setLevelBudget(
    levelConfig.budget ??
      calculateRecommendedBudget(levelMST.minCost, levelConfig.budgetMultiplier ?? 1.25)
  );
  failedChecks = 0;
  maxFailedChecks = levelConfig.maxFailedChecks ?? null;
  levelFailed = false;
  isPaused = false;
  if (btnPause) btnPause.textContent = 'Pause';
  if (renderSceneCallback) renderer.start(renderSceneCallback);
  updateStats();

  if (levelConfig.hasTimer === false) {
    if (timerIntervalId !== null) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
    elapsedSeconds = 0;
    if (statTimer) statTimer.textContent = 'No Timer';
  } else {
    startTimer(levelConfig);
  }

  showScreen(gameContainer);
  renderer.resize();
  showStatus(`Level ${levelConfig.id}: ${levelConfig.name}`);
}

function showStatus(message, isError = false) {
  if (statusText) {
    statusText.textContent = message;
  }
  if (hud) {
    hud.classList.toggle('error', isError);
  }
}

function setActiveTool(toolName) {
  activeTool = toolName;
  toolButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === toolName);
  });

  showStatus(`Tool: ${toolName}`);
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function startTimer(levelConfig = null) {
  if (timerIntervalId !== null) clearInterval(timerIntervalId);
  const timeLimit = levelConfig?.timeLimit ?? null;
  const shiftInterval = levelConfig?.shiftInterval ?? null;
  elapsedSeconds = 0;
  shiftStep = 0;

  if (statTimer) {
    statTimer.textContent = formatTime(timeLimit ?? 0);
  }

  timerIntervalId = setInterval(() => {
    if (isPaused) return;
    elapsedSeconds += 1;

    if (shiftInterval && elapsedSeconds % shiftInterval === 0 && levelConfig?.shiftingSettlements) {
      shiftStep = (shiftStep + 1) % 2;
      settlementManager.getAll().forEach((s) => {
        const positions = levelConfig.shiftingSettlements[s.id];
        if (positions && positions[shiftStep]) {
          s.gx = positions[shiftStep].gx;
          s.gy = positions[shiftStep].gy;
        }
      });

      const removedCount = gameState.revalidateRoads(
        settlementManager.getAll(),
        renderer.cellSize,
        obstacleManager
      );
      levelMST = calculateKruskalMST(
        settlementManager.getAll(),
        renderer.cellSize,
        obstacleManager
      );
      updateStats();
      showStatus(
        removedCount > 0
          ? `Ground shifted! ${removedCount} invalid road(s) removed.`
          : 'Ground shifted! Settlement positions updated.'
      );
    }

    if (timeLimit !== null) {
      const remaining = Math.max(0, timeLimit - elapsedSeconds);
      if (statTimer) statTimer.textContent = formatTime(remaining);
      if (remaining === 0) {
        triggerGameOver("Time's up! You ran out of time before connecting all settlements.");
      }
    } else if (statTimer) {
      statTimer.textContent = formatTime(elapsedSeconds);
    }
  }, 1000);
}

function updateStats() {
  const roads = gameState.getRoads();
  const roadCount = roads.length;
  const totalExpenditure = gameState.getTotalExpenditure();
  const budget = gameState.getBudget();
  const network = analyzeNetwork(settlementManager.getAll(), roads);

  if (statLevel) statLevel.textContent = String(gameState.getLevel());
  if (statBudget) statBudget.textContent = `$${budget.toLocaleString()}`;
  if (statExpenditure) statExpenditure.textContent = `$${totalExpenditure.toLocaleString()}`;
  if (statRoads) statRoads.textContent = String(roadCount);
  if (statConnections) {
    statConnections.textContent = `${network.connectedSettlements} / ${network.totalSettlements}`;
  }
  if (statNetwork) {
    statNetwork.textContent = network.isFullyConnected ? 'Complete' : 'Incomplete';
  }
  if (network.isFullyConnected) {
    triggerLevelWin(network, totalExpenditure);
  }
  if (statOptimal && levelMST) {
    statOptimal.textContent = `$${levelMST.minCost.toLocaleString()}`;
  }
  if (statEfficiency && levelMST) {
    const efficiency = calculateNetworkEfficiency(
      totalExpenditure,
      levelMST.minCost,
      network.isFullyConnected
    );
    statEfficiency.textContent = efficiency !== null ? `${efficiency}%` : '—';
  }
}

function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);

  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(px - projX, py - projY);
}

function findRoadNearPoint(sx, sy, threshold = 10) {
  const settlements = settlementManager.getAll();
  const byId = new Map(settlements.map((s) => [s.id, s]));

  let closestRoad = null;
  let minDistance = threshold;

  gameState.getRoads().forEach((road) => {
    const from = byId.get(road.fromId);
    const to = byId.get(road.toId);
    if (!from || !to) return;

    const start = renderer.gridToScreen(from.gx + 0.5, from.gy + 0.5);
    const end = renderer.gridToScreen(to.gx + 0.5, to.gy + 0.5);
    const dist = pointToSegmentDistance(sx, sy, start.x, start.y, end.x, end.y);

    if (dist <= minDistance) {
      minDistance = dist;
      closestRoad = road;
    }
  });

  return closestRoad;
}

function findSettlementNearPoint(sx, sy) {
  const hitRadius = Math.max(20, renderer.cellSize * 0.55);
  let closest = null;
  let minDistance = hitRadius;

  settlementManager.getAll().forEach((settlement) => {
    const center = renderer.gridToScreen(settlement.gx + 0.5, settlement.gy + 0.5);
    const dist = Math.hypot(sx - center.x, sy - center.y);
    if (dist <= minDistance) {
      minDistance = dist;
      closest = settlement;
    }
  });

  return closest;
}

function handleCanvasClick(event) {
  if (isPaused) {
    showStatus('Game paused — click Resume to continue.');
    return;
  }
  if (levelFailed) {
    showStatus('Level failed. Clear map or return to menu to retry.', true);
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const sx = event.clientX - rect.left;
  const sy = event.clientY - rect.top;
  const clickedSettlement = findSettlementNearPoint(sx, sy);

  if (activeTool === 'road') {
    if (!clickedSettlement) {
      if (gameState.selectedSettlement) {
        showStatus('Invalid target: click a settlement to complete the road.', true);
      } else {
        showStatus('Tool: road');
      }
      gameState.clearSelection();
      return;
    }

    if (!gameState.selectedSettlement) {
      gameState.selectSettlement(clickedSettlement);
      showStatus(`Selected ${clickedSettlement.label} — click another settlement`);
      return;
    }

    const result = gameState.addRoad(
      gameState.selectedSettlement,
      clickedSettlement,
      renderer.cellSize,
      obstacleManager
    );
    if (result.ok) {
      soundEffects.playBuild();
      showStatus(
        `Road built: ${gameState.selectedSettlement.label} ↔ ${clickedSettlement.label} ($${result.road.cost})`
      );
      updateStats();
    } else {
      soundEffects.playError();
      showStatus(result.reason, true);
    }
    gameState.clearSelection();
  } else if (activeTool === 'bulldoze') {
    const road = findRoadNearPoint(sx, sy);
    if (road) {
      const removed = gameState.removeRoad(road.id);
      if (removed) {
        soundEffects.playDemolish();
        updateStats();
        showStatus(`Road demolished (+$${removed.cost} refunded)`);
      }
    } else {
      soundEffects.playError();
      showStatus('Click a road to demolish');
    }
  } else if (activeTool === 'select') {
    const road = findRoadNearPoint(sx, sy);
    if (road) {
      showStatus(`Selected road (Cost: $${road.cost})`);
    } else if (clickedSettlement) {
      showStatus(`Selected settlement ${clickedSettlement.label}`);
    }
  }
}

function initControls() {
  toolButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const { tool } = btn.dataset;
      if (tool) {
        setActiveTool(tool);
        gameState?.clearSelection();
      }
    });
  });

  if (btnCheckNetwork) {
    btnCheckNetwork.addEventListener('click', () => {
      if (levelFailed) return;
      const network = analyzeNetwork(settlementManager.getAll(), gameState.getRoads());
      if (network.isFullyConnected) {
        triggerLevelWin(network, gameState.getTotalExpenditure());
        return;
      }

      failedChecks += 1;
      if (maxFailedChecks !== null) {
        if (failedChecks >= maxFailedChecks) {
          triggerGameOver(`Maximum ${maxFailedChecks} failed network checks reached.`);
        } else {
          showStatus(
            `Network incomplete (${failedChecks}/${maxFailedChecks} failed checks used).`,
            true
          );
        }
      } else {
        showStatus(
          `Network incomplete: ${network.connectedSettlements}/${network.totalSettlements} connected.`,
          true
        );
      }
    });
  }

  if (btnUndo) {
    btnUndo.addEventListener('click', () => {
      if (isPaused || levelFailed) return;
      const removed = gameState.undoLastRoad();
      if (removed) {
        soundEffects.playDemolish();
        updateStats();
        showStatus(`Undid last road (+$${removed.cost} refunded)`);
      } else {
        soundEffects.playError();
        showStatus('Nothing to undo', true);
      }
    });
  }

  if (btnClear) {
    btnClear.addEventListener('click', () => {
      gameState.clearRoads();
      failedChecks = 0;
      levelFailed = false;
      updateStats();
      showStatus('Map cleared');
    });
  }

  if (btnStartGame) {
    btnStartGame.addEventListener('click', () => startLevel(1));
  }
  if (btnLevelSelect) {
    btnLevelSelect.addEventListener('click', () => showScreen(screenLevels));
  }
  if (btnHowToPlay) {
    btnHowToPlay.addEventListener('click', () => showScreen(screenHowTo));
  }
  if (btnLevelsBack) {
    btnLevelsBack.addEventListener('click', () => showScreen(screenMenu));
  }
  if (btnHowToBack) {
    btnHowToBack.addEventListener('click', () => showScreen(screenMenu));
  }
  howtoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.topic) {
        selectHowToTopic(tab.dataset.topic);
      }
    });
  });
  if (btnPause) {
    btnPause.addEventListener('click', () => {
      isPaused = !isPaused;
      btnPause.textContent = isPaused ? 'Resume' : 'Pause';
      if (isPaused) {
        renderer.stop();
        showStatus('Game paused');
      } else {
        if (renderSceneCallback) renderer.start(renderSceneCallback);
        showStatus('Game resumed');
      }
    });
  }
  if (btnRestart) {
    btnRestart.addEventListener('click', () => {
      startLevel(gameState.getLevel());
      showStatus(`Level ${gameState.getLevel()} restarted`);
    });
  }
  if (btnMenu) {
    btnMenu.addEventListener('click', () => {
      isPaused = true;
      renderer.stop();
      if (btnPause) btnPause.textContent = 'Resume';
      showScreen(screenMenu);
    });
  }
  if (btnNextLevel) {
    btnNextLevel.addEventListener('click', () => {
      const next = Math.min(LEVELS.length, gameState.getLevel() + 1);
      startLevel(next);
    });
  }
  if (btnWinReplay) {
    btnWinReplay.addEventListener('click', () => startLevel(gameState.getLevel()));
  }
  if (btnWinMenu) {
    btnWinMenu.addEventListener('click', () => showScreen(screenMenu));
  }
  if (btnGameOverRetry) {
    btnGameOverRetry.addEventListener('click', () => startLevel(gameState.getLevel()));
  }
  if (btnGameOverMenu) {
    btnGameOverMenu.addEventListener('click', () => showScreen(screenMenu));
  }
}

function initGame() {
  if (!gameContainer || !canvas) {
    console.error('Game container or canvas element not found.');
    return;
  }

  renderer = new Renderer(canvas, { cellSize: 40 });
  settlementManager = new SettlementManager();
  obstacleManager = new ObstacleManager();
  levelMST = calculateKruskalMST(
    settlementManager.getAll(),
    renderer.cellSize,
    obstacleManager
  );
  const recommendedBudget = calculateRecommendedBudget(levelMST.minCost);
  gameState = new GameState(recommendedBudget);

  renderer.resize();
  window.addEventListener('resize', () => renderer.resize());
  canvas.addEventListener('click', handleCanvasClick);
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    cursorPos = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  });
  canvas.addEventListener('mouseleave', () => {
    cursorPos = null;
  });
  canvas.addEventListener('touchstart', (event) => {
    if (event.touches.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    cursorPos = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    };
  }, { passive: true });
  canvas.addEventListener('touchmove', (event) => {
    if (event.touches.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    cursorPos = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    };
  }, { passive: true });
  canvas.addEventListener('touchend', () => {
    cursorPos = null;
  });

  applySavedProgress(LEVELS);
  initControls();
  renderLevelGrid();
  selectHowToTopic('selection');
  setActiveTool(activeTool);
  updateStats();

  renderSceneCallback = (r) => {
    const settlements = settlementManager.getAll();
    const byId = new Map(settlements.map((s) => [s.id, s]));

    obstacleManager.getAll().forEach((obs) => {
      r.drawObstacle(obs);
    });

    gameState.getRoads().forEach((road) => {
      const from = byId.get(road.fromId);
      const to = byId.get(road.toId);
      if (from && to) {
        r.drawRoad(from, to, road.cost);
      }
    });

    if (activeTool === 'road' && gameState.selectedSettlement && cursorPos) {
      const selected = gameState.selectedSettlement;
      const hovered = findSettlementNearPoint(cursorPos.x, cursorPos.y);

      const start = r.gridToScreen(selected.gx + 0.5, selected.gy + 0.5);
      const targetPos = hovered
        ? r.gridToScreen(hovered.gx + 0.5, hovered.gy + 0.5)
        : cursorPos;

      const estimatedCost = hovered
        ? calculateRoadCost(selected, hovered, r.cellSize)
        : Math.round(Math.hypot(cursorPos.x - start.x, cursorPos.y - start.y) / 8);

      const isValid = hovered
        ? gameState.validateRoad(selected, hovered, r.cellSize, obstacleManager).valid
        : false;

      r.drawRoadPreview(selected, targetPos, estimatedCost, isValid);
    }

    settlements.forEach((settlement) => {
      const isSelected = gameState.selectedSettlement?.id === settlement.id;
      r.drawSettlement(
        settlement.gx,
        settlement.gy,
        settlement.label,
        settlement.color,
        isSelected
      );
    });
  };

  renderer.start(renderSceneCallback);
}

document.addEventListener('DOMContentLoaded', initGame);
