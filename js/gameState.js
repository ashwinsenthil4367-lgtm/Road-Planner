export function calculateRoadCost(fromSettlement, toSettlement, cellSize = 40) {
  const dx = (toSettlement.gx - fromSettlement.gx) * cellSize;
  const dy = (toSettlement.gy - fromSettlement.gy) * cellSize;
  const length = Math.hypot(dx, dy);
  return Math.round(length / 8);
}

export class GameState {
  constructor(initialBudget = 1000, level = 1) {
    this.level = level;
    this.initialBudget = initialBudget;
    this.budget = initialBudget;
    this.selectedSettlement = null;
    this.roads = [];
    this.nextRoadId = 1;
  }

  getLevel() {
    return this.level;
  }

  setLevel(level) {
    this.level = level;
  }

  selectSettlement(settlement) {
    this.selectedSettlement = settlement;
  }

  clearSelection() {
    this.selectedSettlement = null;
  }

  hasRoad(aId, bId) {
    return this.roads.some(
      (road) =>
        (road.fromId === aId && road.toId === bId) ||
        (road.fromId === bId && road.toId === aId)
    );
  }

  validateRoad(fromSettlement, toSettlement, cellSize = 40, obstacleManager = null) {
    if (!fromSettlement || !toSettlement) {
      return { valid: false, reason: 'Select two valid settlements to build a road.' };
    }
    if (fromSettlement.id === toSettlement.id) {
      return { valid: false, reason: 'Cannot connect a settlement to itself.' };
    }
    if (this.hasRoad(fromSettlement.id, toSettlement.id)) {
      return {
        valid: false,
        reason: `A road already exists between ${fromSettlement.label} and ${toSettlement.label}.`,
      };
    }

    if (obstacleManager) {
      const x1 = (fromSettlement.gx + 0.5) * cellSize;
      const y1 = (fromSettlement.gy + 0.5) * cellSize;
      const x2 = (toSettlement.gx + 0.5) * cellSize;
      const y2 = (toSettlement.gy + 0.5) * cellSize;
      if (obstacleManager.intersectsSegment(x1, y1, x2, y2, cellSize)) {
        return {
          valid: false,
          reason: 'Cannot build road through a lake or obstacle.',
        };
      }
    }

    const cost = calculateRoadCost(fromSettlement, toSettlement, cellSize);
    if (cost > this.budget) {
      return {
        valid: false,
        cost,
        reason: `Insufficient budget: need $${cost}, have $${this.budget}.`,
      };
    }

    return { valid: true, cost };
  }

  addRoad(fromSettlement, toSettlement, cellSize = 40, obstacleManager = null) {
    const validation = this.validateRoad(
      fromSettlement,
      toSettlement,
      cellSize,
      obstacleManager
    );
    if (!validation.valid) {
      return { ok: false, reason: validation.reason };
    }

    const road = {
      id: `r-${this.nextRoadId++}`,
      fromId: fromSettlement.id,
      toId: toSettlement.id,
      cost: validation.cost,
    };
    this.roads.push(road);
    this.budget -= validation.cost;
    return { ok: true, road };
  }

  undoLastRoad() {
    if (this.roads.length === 0) return null;
    const removed = this.roads.pop();
    this.budget += removed.cost;
    return removed;
  }

  removeRoad(roadId) {
    const index = this.roads.findIndex((road) => road.id === roadId);
    if (index === -1) return null;

    const [removed] = this.roads.splice(index, 1);
    this.budget += removed.cost;
    return removed;
  }

  getBudget() {
    return this.budget;
  }

  getRemainingFunds() {
    return this.budget;
  }

  setLevelBudget(amount) {
    this.initialBudget = amount;
    this.budget = amount;
    this.roads = [];
    this.clearSelection();
  }

  getTotalExpenditure() {
    return this.roads.reduce((sum, road) => sum + road.cost, 0);
  }

  getRoads() {
    return this.roads;
  }

  clearRoads() {
    this.roads = [];
    this.budget = this.initialBudget;
    this.clearSelection();
  }

  revalidateRoads(settlements, cellSize = 40, obstacleManager = null) {
    const byId = new Map(settlements.map((s) => [s.id, s]));
    const validRoads = [];
    let removedCount = 0;

    this.roads.forEach((road) => {
      const from = byId.get(road.fromId);
      const to = byId.get(road.toId);
      if (!from || !to) {
        this.budget += road.cost;
        removedCount += 1;
        return;
      }

      if (obstacleManager) {
        const x1 = (from.gx + 0.5) * cellSize;
        const y1 = (from.gy + 0.5) * cellSize;
        const x2 = (to.gx + 0.5) * cellSize;
        const y2 = (to.gy + 0.5) * cellSize;
        if (obstacleManager.intersectsSegment(x1, y1, x2, y2, cellSize)) {
          this.budget += road.cost;
          removedCount += 1;
          return;
        }
      }

      const newCost = calculateRoadCost(from, to, cellSize);
      this.budget += road.cost - newCost;
      road.cost = newCost;
      validRoads.push(road);
    });

    this.roads = validRoads;
    return removedCount;
  }
}
