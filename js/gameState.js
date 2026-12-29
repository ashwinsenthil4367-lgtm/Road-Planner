export function calculateRoadCost(fromSettlement, toSettlement, cellSize = 40) {
  const dx = (toSettlement.gx - fromSettlement.gx) * cellSize;
  const dy = (toSettlement.gy - fromSettlement.gy) * cellSize;
  const length = Math.hypot(dx, dy);
  return Math.round(length / 8);
}

export class GameState {
  constructor(initialBudget = 1000) {
    this.initialBudget = initialBudget;
    this.budget = initialBudget;
    this.selectedSettlement = null;
    this.roads = [];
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

  validateRoad(fromSettlement, toSettlement, cellSize = 40) {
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

  addRoad(fromSettlement, toSettlement, cellSize = 40) {
    const validation = this.validateRoad(fromSettlement, toSettlement, cellSize);
    if (!validation.valid) {
      return { ok: false, reason: validation.reason };
    }

    const road = {
      id: `r-${this.roads.length + 1}`,
      fromId: fromSettlement.id,
      toId: toSettlement.id,
      cost: validation.cost,
    };
    this.roads.push(road);
    this.budget -= validation.cost;
    return { ok: true, road };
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
}
