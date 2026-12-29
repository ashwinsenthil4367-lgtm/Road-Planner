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

  addRoad(fromSettlement, toSettlement, cellSize = 40) {
    if (!fromSettlement || !toSettlement) return null;
    if (fromSettlement.id === toSettlement.id) return null;
    if (this.hasRoad(fromSettlement.id, toSettlement.id)) return null;

    const cost = calculateRoadCost(fromSettlement, toSettlement, cellSize);
    const road = {
      id: `r-${this.roads.length + 1}`,
      fromId: fromSettlement.id,
      toId: toSettlement.id,
      cost,
    };
    this.roads.push(road);
    this.budget -= cost;
    return road;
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
