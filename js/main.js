const gameContainer = document.getElementById('game-container');
const canvas = document.getElementById('game-canvas');
const statusText = document.getElementById('status-text');

function resizeCanvas() {
  if (!canvas || !canvas.parentElement) return;
  const { clientWidth, clientHeight } = canvas.parentElement;
  canvas.width = clientWidth;
  canvas.height = clientHeight;
}

function initGame() {
  if (!gameContainer || !canvas) {
    console.error('Game container or canvas element not found.');
    return;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  if (statusText) {
    statusText.textContent = 'Initialized';
  }
}

document.addEventListener('DOMContentLoaded', initGame);
