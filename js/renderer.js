export class Renderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cellSize = options.cellSize ?? 40;
    this.gridColor = options.gridColor ?? 'rgba(148, 163, 184, 0.14)';
    this.axisColor = options.axisColor ?? 'rgba(56, 189, 248, 0.25)';

    this.width = 0;
    this.height = 0;
    this.dpr = window.devicePixelRatio || 1;
    this.rafId = null;
    this.renderCallback = null;
  }

  resize() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const { clientWidth, clientHeight } = this.canvas.parentElement;
    this.dpr = window.devicePixelRatio || 1;
    this.width = clientWidth;
    this.height = clientHeight;

    this.canvas.width = Math.floor(clientWidth * this.dpr);
    this.canvas.height = Math.floor(clientHeight * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.renderCallback && this.rafId === null) {
      this.clear();
      this.drawGrid();
      this.renderCallback(this, performance.now());
    }
  }

  gridToScreen(gx, gy) {
    return {
      x: gx * this.cellSize,
      y: gy * this.cellSize,
    };
  }

  screenToGrid(sx, sy) {
    return {
      gx: Math.floor(sx / this.cellSize),
      gy: Math.floor(sy / this.cellSize),
    };
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  drawGrid() {
    const { ctx, width, height, cellSize, gridColor, axisColor } = this;
    ctx.save();
    ctx.lineWidth = 1;

    for (let x = 0; x <= width; x += cellSize) {
      ctx.strokeStyle = x === 0 ? axisColor : gridColor;
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y += cellSize) {
      ctx.strokeStyle = y === 0 ? axisColor : gridColor;
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawLine(x1, y1, x2, y2, color = '#94a3b8', lineWidth = 2) {
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  drawCircle(x, y, radius, fillColor = '#38bdf8', strokeColor = null, lineWidth = 2) {
    const { ctx } = this;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fill();
    }
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRect(x, y, w, h, fillColor = '#1e293b', strokeColor = null, lineWidth = 1) {
    const { ctx } = this;
    ctx.save();
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fillRect(x, y, w, h);
    }
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.strokeRect(x, y, w, h);
    }
    ctx.restore();
  }

  drawText(text, x, y, options = {}) {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = options.color ?? '#e6ebf5';
    ctx.font = options.font ?? '12px system-ui, sans-serif';
    ctx.textAlign = options.align ?? 'center';
    ctx.textBaseline = options.baseline ?? 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  drawObstacle(obstacle) {
    const { x, y } = this.gridToScreen(obstacle.gx, obstacle.gy);
    const radius = obstacle.radius * this.cellSize;

    if (obstacle.type === 'lake') {
      this.drawCircle(x, y, radius, 'rgba(2, 132, 199, 0.45)', '#38bdf8', 2);
      this.drawCircle(x - radius * 0.2, y - radius * 0.2, radius * 0.35, 'rgba(125, 211, 252, 0.2)');
    } else {
      this.drawCircle(x, y, radius, '#334155', '#64748b', 2);
      this.drawCircle(x, y, radius * 0.55, '#475569');
    }
  }

  drawRoad(fromSettlement, toSettlement, cost = null) {
    const start = this.gridToScreen(fromSettlement.gx + 0.5, fromSettlement.gy + 0.5);
    const end = this.gridToScreen(toSettlement.gx + 0.5, toSettlement.gy + 0.5);

    this.drawLine(start.x, start.y, end.x, end.y, '#475569', 8);
    this.drawLine(start.x, start.y, end.x, end.y, '#94a3b8', 2);

    if (cost !== null) {
      const midX = (start.x + end.x) / 2;
      const midY = (start.y + end.y) / 2;
      this.drawRect(midX - 18, midY - 10, 36, 20, '#0f131a', '#475569', 1);
      this.drawText(`$${cost}`, midX, midY, {
        color: '#facc15',
        font: '600 11px system-ui, sans-serif',
      });
    }
  }

  drawRoadPreview(fromSettlement, targetPos, cost, isValid) {
    const start = this.gridToScreen(fromSettlement.gx + 0.5, fromSettlement.gy + 0.5);
    const color = isValid ? '#22c55e' : '#ef4444';

    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(targetPos.x, targetPos.y);
    ctx.stroke();
    ctx.restore();

    if (cost !== null) {
      const midX = (start.x + targetPos.x) / 2;
      const midY = (start.y + targetPos.y) / 2;
      this.drawRect(midX - 20, midY - 10, 40, 20, '#0f131a', color, 1);
      this.drawText(`$${cost}`, midX, midY, {
        color,
        font: '600 11px system-ui, sans-serif',
      });
    }
  }

  drawSettlement(gx, gy, label = '', color = '#38bdf8', isSelected = false) {
    const { x, y } = this.gridToScreen(gx + 0.5, gy + 0.5);
    const radius = Math.max(10, this.cellSize * 0.32);

    if (isSelected) {
      this.drawCircle(x, y, radius + 5, null, '#facc15', 2.5);
    }

    this.drawCircle(x, y, radius, color, '#0f131a', 2);
    if (label) {
      this.drawText(label, x, y, {
        color: '#0f131a',
        font: '700 12px system-ui, sans-serif',
      });
    }
  }

  start(renderCallback) {
    this.renderCallback = renderCallback;
    if (this.rafId !== null) return;

    const loop = (timestamp) => {
      this.clear();
      this.drawGrid();
      if (this.renderCallback) {
        this.renderCallback(this, timestamp);
      }
      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
