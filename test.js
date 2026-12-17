// node test.js – automated sanity checks for Road Planner core logic.
const RP = require('./core.js');
let bad = 0;
const ok = (condition, message) => {
  if (!condition) { bad++; console.log('FAIL:', message); }
};

RP.LEVELS.forEach((level, levelIndex) => {
  const layouts = [level.nodes.map(n => ({ x: n.x, y: n.y }))];
  if (level.shift) layouts.push(level.nodes.map(n => n.alt ? { x: n.alt.x, y: n.alt.y } : { x: n.x, y: n.y }));
  layouts.forEach((nodes, layoutIndex) => {
    const result = RP.mst(nodes, level.obs, []);
    ok(result.connected, `L${levelIndex + 1} layout ${layoutIndex} should be connectable`);
    nodes.forEach((node, nodeIndex) => level.obs.forEach(rect => {
      ok(!(node.x > rect.x - 20 && node.x < rect.x + rect.w + 20 && node.y > rect.y - 20 && node.y < rect.y + rect.h + 20), `L${levelIndex + 1} node ${nodeIndex} overlaps an obstacle`);
    }));
    ok(RP.budgetFor(level, nodes) >= result.total, `L${levelIndex + 1} budget should cover the cheapest network`);
    console.log(`L${levelIndex + 1} layout ${layoutIndex}: optimal ${result.total}, budget ${Math.ceil(result.total * level.factor)}`);
  });
});

const sample = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 200, y: 0 }];
ok(RP.cost({ x: 0, y: 0 }, { x: 80, y: 0 }) === 10, 'road cost calculation');
ok(RP.blocked([{ x: 0, y: 0 }, { x: 100, y: 0 }], [{ x: 40, y: -10, w: 20, h: 20 }], 0, 1) !== null, 'obstacles block roads');
ok(RP.mst(sample, [], [[0, 1], [1, 2]]).total === 0, 'existing roads count as free in MST estimate');
ok(new Set(RP.components(3, [[0, 1], [1, 2]])).size === 1, 'connected components identify a complete network');
ok(RP.roadsCost(sample, [[0, 1], [1, 2]]) === 26, 'total road cost is calculated');
const network = RP.networkStats(sample, [[0, 1], [1, 2]]);
ok(network.connected && network.linked === 3 && network.roadCount === 2 && network.totalCost === 26, 'network summary reports complete network details');
ok(RP.starRating(100, 100) === 3, 'optimal network earns three stars');
ok(RP.starRating(110, 100) === 2, 'network within ten percent earns two stars');
ok(RP.starRating(111, 100) === 1, 'cost above ten percent earns one star');
ok(RP.starRating(-1, 100) === 0, 'invalid score input earns no stars');
ok(RP.starRating(100, 0) === 1, 'positive cost against zero optimum receives one star');
ok(RP.roadProblem(sample, [], 0, 1, [], 0, 20, true) === null, 'valid road is allowed');
ok(RP.roadProblem(sample, [], 0, 1, [[0, 1]], 0, 20, true) !== null, 'duplicate road is rejected');
ok(RP.roadProblem(sample, [], 0, 0, [], 0, 20, true) !== null, 'same settlement cannot connect to itself');
ok(RP.roadProblem(sample, [], 0, 2, [], 0, 10, true) !== null, 'over-budget road is rejected');
ok(RP.roadProblem(sample, [{ x: 40, y: -10, w: 20, h: 20 }], 0, 1, [], 0, 20, false) !== null, 'road through obstacle is rejected');
ok(RP.roadProblem(sample, [], -1, 1, [], 0, 20, false) !== null, 'invalid settlement index is rejected');

console.log(bad ? `${bad} TEST(S) FAILED` : 'ALL TESTS PASSED');
process.exit(bad ? 1 : 0);
