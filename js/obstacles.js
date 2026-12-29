export const DEFAULT_OBSTACLES = [
  { id: 'obs-1', type: 'lake', gx: 6.2, gy: 6.2, radius: 1.35 },
  { id: 'obs-2', type: 'obstacle', gx: 10.5, gy: 6.5, radius: 0.9 },
  { id: 'obs-3', type: 'lake', gx: 8.5, gy: 11.2, radius: 1.2 },
];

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

export class ObstacleManager {
  constructor(initialObstacles = DEFAULT_OBSTACLES) {
    this.obstacles = initialObstacles.map((o) => ({ ...o }));
  }

  getAll() {
    return this.obstacles;
  }

  intersectsSegment(x1, y1, x2, y2, cellSize) {
    return this.obstacles.some((obs) => {
      const cx = obs.gx * cellSize;
      const cy = obs.gy * cellSize;
      const r = obs.radius * cellSize;
      return pointToSegmentDistance(cx, cy, x1, y1, x2, y2) <= r;
    });
  }
}
