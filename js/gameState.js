export class GameState {
  constructor() {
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

  addRoad(fromSettlement, toSettlement) {
    if (!fromSettlement || !toSettlement) return null;
    if (fromSettlement.id === toSettlement.id) return null;
    if (this.hasRoad(fromSettlement.id, toSettlement.id)) return null;

    const road = {
      id: `r-${this.roads.length + 1}`,
      fromId: fromSettlement.id,
      toId: toSettlement.id,
    };
    this.roads.push(road);
    return road;
  }

  getRoads() {
    return this.roads;
  }

  clearRoads() {
    this.roads = [];
    this.clearSelection();
  }
}
