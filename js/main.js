import { Renderer } from './renderer.js';
import { SettlementManager } from './settlements.js';
import { GameState } from './gameState.js';

const gameContainer = document.getElementById('game-container');
const canvas = document.getElementById('game-canvas');
const statusText = document.getElementById('status-text');
const statExpenditure = document.getElementById('stat-expenditure');
const statRoads = document.getElementById('stat-roads');
const statConnections = document.getElementById('stat-connections');
const toolButtons = document.querySelectorAll('.btn-tool');
const btnClear = document.getElementById('btn-clear');

let activeTool = 'road';
let renderer = null;
let settlementManager = null;
let gameState = null;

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
  if (statExpenditure) statExpenditure.textContent = `$${totalExpenditure.toLocaleString()}`;
  if (statRoads) statRoads.textContent = String(roadCount);
  if (statConnections) statConnections.textContent = String(roadCount);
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
