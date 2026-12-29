export function analyzeNetwork(settlements, roads) {
  const totalSettlements = settlements.length;
  if (totalSettlements === 0) {
    return {
      totalSettlements: 0,
      connectedSettlements: 0,
      isFullyConnected: false,
    };
  }

  const adjacency = new Map();
  settlements.forEach((s) => adjacency.set(s.id, new Set()));

  roads.forEach((road) => {
    if (adjacency.has(road.fromId) && adjacency.has(road.toId)) {
      adjacency.get(road.fromId).add(road.toId);
      adjacency.get(road.toId).add(road.fromId);
    }
  });

  let connectedSettlements = 0;
  adjacency.forEach((neighbors) => {
    if (neighbors.size > 0) {
      connectedSettlements += 1;
    }
  });

  const visited = new Set();
  const queue = [settlements[0].id];
  visited.add(settlements[0].id);

  while (queue.length > 0) {
    const current = queue.shift();
    const neighbors = adjacency.get(current);
    if (!neighbors) continue;

    neighbors.forEach((neighborId) => {
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push(neighborId);
      }
    });
  }

  return {
    totalSettlements,
    connectedSettlements,
    isFullyConnected: visited.size === totalSettlements,
  };
}
