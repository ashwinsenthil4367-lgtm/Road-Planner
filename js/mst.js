import { calculateRoadCost } from './gameState.js';

class UnionFind {
  constructor(ids) {
    this.parent = new Map();
    this.rank = new Map();
    ids.forEach((id) => {
      this.parent.set(id, id);
      this.rank.set(id, 0);
    });
  }

  find(id) {
    if (this.parent.get(id) !== id) {
      this.parent.set(id, this.find(this.parent.get(id)));
    }
    return this.parent.get(id);
  }

  union(a, b) {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;

    const rankA = this.rank.get(rootA);
    const rankB = this.rank.get(rootB);

    if (rankA < rankB) {
      this.parent.set(rootA, rootB);
    } else if (rankA > rankB) {
      this.parent.set(rootB, rootA);
    } else {
      this.parent.set(rootB, rootA);
      this.rank.set(rootA, rankA + 1);
    }
    return true;
  }
}

export function calculateKruskalMST(settlements, cellSize = 40, obstacleManager = null) {
  if (!settlements || settlements.length < 2) {
    return { edges: [], minCost: 0, isConnected: settlements?.length === 1 };
  }

  const edges = [];
  for (let i = 0; i < settlements.length; i += 1) {
    for (let j = i + 1; j < settlements.length; j += 1) {
      const a = settlements[i];
      const b = settlements[j];

      if (obstacleManager) {
        const x1 = (a.gx + 0.5) * cellSize;
        const y1 = (a.gy + 0.5) * cellSize;
        const x2 = (b.gx + 0.5) * cellSize;
        const y2 = (b.gy + 0.5) * cellSize;
        if (obstacleManager.intersectsSegment(x1, y1, x2, y2, cellSize)) {
          continue;
        }
      }

      edges.push({
        fromId: a.id,
        toId: b.id,
        cost: calculateRoadCost(a, b, cellSize),
      });
    }
  }

  edges.sort((e1, e2) => e1.cost - e2.cost);

  const uf = new UnionFind(settlements.map((s) => s.id));
  const mstEdges = [];
  let minCost = 0;

  for (const edge of edges) {
    if (uf.union(edge.fromId, edge.toId)) {
      mstEdges.push(edge);
      minCost += edge.cost;
      if (mstEdges.length === settlements.length - 1) {
        break;
      }
    }
  }

  return {
    edges: mstEdges,
    minCost,
    isConnected: mstEdges.length === settlements.length - 1,
  };
}

export function calculateRecommendedBudget(minCost, bufferMultiplier = 1.25) {
  if (minCost <= 0) return 100;
  return Math.ceil((minCost * bufferMultiplier) / 10) * 10;
}

export function calculateNetworkEfficiency(actualExpenditure, minCost, isFullyConnected) {
  if (!isFullyConnected || actualExpenditure <= 0 || minCost <= 0) {
    return null;
  }
  return Math.min(100, Math.round((minCost / actualExpenditure) * 100));
}
