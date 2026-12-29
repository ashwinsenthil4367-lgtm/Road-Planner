import { Renderer } from './renderer.js';

const gameContainer = document.getElementById('game-container');
const canvas = document.getElementById('game-canvas');
const statusText = document.getElementById('status-text');
const toolButtons = document.querySelectorAll('.btn-tool');

let activeTool = 'road';
let renderer = null;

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
  renderer.resize();
  window.addEventListener('resize', () => renderer.resize());

  initControls();
  setActiveTool(activeTool);

  renderer.start(() => {
    // Ready for game entities and settlement rendering
  });
}

document.addEventListener('DOMContentLoaded', initGame);
