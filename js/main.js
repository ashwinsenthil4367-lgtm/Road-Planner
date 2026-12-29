const gameContainer = document.getElementById('game-container');
const canvas = document.getElementById('game-canvas');
const statusText = document.getElementById('status-text');
const toolButtons = document.querySelectorAll('.btn-tool');

let activeTool = 'road';

function resizeCanvas() {
  if (!canvas || !canvas.parentElement) return;
  const { clientWidth, clientHeight } = canvas.parentElement;
  canvas.width = clientWidth;
  canvas.height = clientHeight;
}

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

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  initControls();
  setActiveTool(activeTool);
}

document.addEventListener('DOMContentLoaded', initGame);
