import { Renderer } from './renderer.js';
import { SettlementManager } from './settlements.js';
import { GameState, calculateRoadCost } from './gameState.js';

const gameContainer = document.getElementById('game-container');
const canvas = document.getElementById('game-canvas');
const statusText = document.getElementById('status-text');
const statBudget = document.getElementById('stat-budget');
const statExpenditure = document.getElementById('stat-expenditure');
const statRoads = document.getElementById('stat-roads');
const statConnections = document.getElementById('stat-connections');
const toolButtons = document.querySelectorAll('.btn-tool');
const btnClear = document.getElementById('btn-clear');

let activeTool = 'road';
let renderer = null;
let settlementManager = null;
let gameState = null;
let cursorPos = null;

function setActiveTool(toolName) {
  activeTool = toolName;
  toolButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === toolName);
  });

  if (statusText) {
    statusText.textContent = `Tool: ${toolName}`;
  }
}

function updateStats() {
  const roadCount = gameState.getRoads().length;
  const totalExpenditure = gameState.getTotalExpenditure();
  const budget = gameState.getBudget();
  if (statBudget) statBudget.textContent = `$${budget.toLocaleString()}`;
  if (statExpenditure) statExpenditure.textContent = `$${totalExpenditure.toLocaleString()}`;
  if (statRoads) statRoads.textContent = String(roadCount);
  if (statConnections) statConnections.textContent = String(roadCount);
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

function handleCanvasClick(event) {
  const rect = canvas.getBoundingClientRect();
  const sx = event.clientX - rect.left;
  const sy = event.clientY - rect.top;
  const { gx, gy } = renderer.screenToGrid(sx, sy);
  const clickedSettlement = settlementManager.getAt(gx, gy);

  if (activeTool === 'road') {
    if (!clickedSettlement) {
      gameState.clearSelection();
      if (statusText) statusText.textContent = 'Tool: road';
      return;
    }

    if (!gameState.selectedSettlement) {
      gameState.selectSettlement(clickedSettlement);
      if (statusText) {
        statusText.textContent = `Selected ${clickedSettlement.label} — click another settlement`;
      }
      return;
    }

    if (gameState.selectedSettlement.id === clickedSettlement.id) {
      gameState.clearSelection();
      if (statusText) statusText.textContent = 'Selection cleared';
      return;
    }

    const created = gameState.addRoad(
      gameState.selectedSettlement,
      clickedSettlement,
      renderer.cellSize
    );
    if (created) {
      if (statusText) {
        statusText.textContent = `Road built: ${gameState.selectedSettlement.label} ↔ ${clickedSettlement.label} ($${created.cost})`;
      }
      updateStats();
    } else if (statusText) {
      statusText.textContent = 'Road already exists';
    }
    gameState.clearSelection();
  } else if (activeTool === 'bulldoze') {
    const road = findRoadNearPoint(sx, sy);
    if (road) {
      const removed = gameState.removeRoad(road.id);
      if (removed) {
        updateStats();
        if (statusText) {
          statusText.textContent = `Road demolished (+$${removed.cost} refunded)`;
        }
      }
    } else if (statusText) {
      statusText.textContent = 'Click a road to demolish';
    }
  } else if (activeTool === 'select') {
    const road = findRoadNearPoint(sx, sy);
    if (road && statusText) {
      statusText.textContent = `Selected road (Cost: $${road.cost})`;
    } else if (clickedSettlement && statusText) {
      statusText.textContent = `Selected settlement ${clickedSettlement.label}`;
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

  if (btnClear) {
    btnClear.addEventListener('click', () => {
      gameState.clearRoads();
      updateStats();
      if (statusText) statusText.textContent = 'Map cleared';
    });
  }
}

function initGame() {
  if (!gameContainer || !canvas) {
    console.error('Game container or canvas element not found.');
    return;
  }

  renderer = new Renderer(canvas, { cellSize: 40 });
  settlementManager = new SettlementManager();
  gameState = new GameState();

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

  initControls();
  setActiveTool(activeTool);
  updateStats();

  renderer.start((r) => {
    const settlements = settlementManager.getAll();
    const byId = new Map(settlements.map((s) => [s.id, s]));

    gameState.getRoads().forEach((road) => {
      const from = byId.get(road.fromId);
      const to = byId.get(road.toId);
      if (from && to) {
        r.drawRoad(from, to, road.cost);
      }
    });

    if (activeTool === 'road' && gameState.selectedSettlement && cursorPos) {
      const selected = gameState.selectedSettlement;
      const { gx, gy } = r.screenToGrid(cursorPos.x, cursorPos.y);
      const hovered = settlementManager.getAt(gx, gy);

      const start = r.gridToScreen(selected.gx + 0.5, selected.gy + 0.5);
      const targetPos = hovered
        ? r.gridToScreen(hovered.gx + 0.5, hovered.gy + 0.5)
        : cursorPos;

      const estimatedCost = hovered
        ? calculateRoadCost(selected, hovered, r.cellSize)
        : Math.round(Math.hypot(cursorPos.x - start.x, cursorPos.y - start.y) / 8);

      const isValid =
        Boolean(hovered) &&
        hovered.id !== selected.id &&
        !gameState.hasRoad(selected.id, hovered.id);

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
  });
}

document.addEventListener('DOMContentLoaded', initGame);
