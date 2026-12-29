import { Renderer } from './renderer.js';
import { SettlementManager } from './settlements.js';

const gameContainer = document.getElementById('game-container');
const canvas = document.getElementById('game-canvas');
const statusText = document.getElementById('status-text');
const toolButtons = document.querySelectorAll('.btn-tool');

let activeTool = 'road';
let renderer = null;
let settlementManager = null;

function setActiveTool(toolName) {
  activeTool = toolName;
  toolButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === toolName);
  });

  if (statusText) {
    statusText.textContent = `Tool: ${toolName}`;
  }
}

function initControls() {
  toolButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const { tool } = btn.dataset;
      if (tool) {
        setActiveTool(tool);
      }
    });
  });
}

function initGame() {
  if (!gameContainer || !canvas) {
    console.error('Game container or canvas element not found.');
    return;
  }

  renderer = new Renderer(canvas, { cellSize: 40 });
  settlementManager = new SettlementManager();
  renderer.resize();
  window.addEventListener('resize', () => renderer.resize());

  initControls();
  setActiveTool(activeTool);

  renderer.start((r) => {
    settlementManager.getAll().forEach((settlement) => {
      r.drawSettlement(settlement.gx, settlement.gy, settlement.label, settlement.color);
    });
  });
}

document.addEventListener('DOMContentLoaded', initGame);
