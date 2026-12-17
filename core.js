// Pure game logic (no DOM) – also used by test.js under Node.
const RP = (() => {
  const NR = 16, SHIFT_EVERY = 20;
  const LEVELS = [
    { name: 'First Roads', time: 0, factor: 1.4, cap: false, tries: 0, shift: false, obs: [],
      nodes: [{x:150,y:200},{x:400,y:150},{x:650,y:220},{x:300,y:400},{x:600,y:430}] },
    { name: 'Shifting Ground', time: 90, factor: 1.25, cap: false, tries: 0, shift: true, obs: [],
      nodes: [{x:120,y:180},{x:330,y:120},{x:560,y:200,alt:{x:520,y:340}},{x:800,y:150},{x:250,y:400},{x:620,y:430,alt:{x:790,y:360}}] },
    { name: 'Tight Budget', time: 0, factor: 1.1, cap: true, tries: 3, shift: false,
      obs: [{x:300,y:160,w:50,h:200},{x:520,y:230,w:160,h:40},{x:740,y:280,w:50,h:160}],
      nodes: [{x:100,y:150},{x:280,y:110},{x:470,y:170},{x:680,y:120},{x:860,y:200},{x:160,y:380},{x:400,y:330},{x:600,y:400}] },
    { name: 'Master Planner', time: 120, factor: 1.2, cap: true, tries: 0, shift: true,
      obs: [{x:200,y:200,w:160,h:40},{x:600,y:200,w:40,h:100}],
      nodes: [{x:90,y:140},{x:260,y:100},{x:430,y:150},{x:620,y:110},{x:840,y:150},{x:150,y:380},{x:380,y:330,alt:{x:380,y:470}},{x:600,y:380},{x:820,y:440}] }
  ];
  const cost = (a, b) => Math.max(1, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 8));
  function segRect(a, b, r) { // Liang–Barsky segment/rectangle intersection
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y, p = [-dx, dx, -dy, dy], q = [a.x - r.x, r.x + r.w - a.x, a.y - r.y, r.y + r.h - a.y];
    for (let i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return false; } else { const t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
    return true;
  }
  function ptSegDist(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1; let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l; t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy)); }
  // returns null if road i–j is allowed, else a reason string
  function blocked(nodes, obs, i, j) {
    for (const r of obs) if (segRect(nodes[i], nodes[j], r)) return 'Blocked by an obstacle';
    for (let k = 0; k < nodes.length; k++) if (k !== i && k !== j && ptSegDist(nodes[k], nodes[i], nodes[j]) < NR + 3) return 'Passes through another settlement';
    return null;
  }
  const find = (u, x) => { while (u[x] !== x) x = u[x] = u[u[x]]; return x; };
  // Kruskal: existing roads are free; returns cost of the extra roads needed and whether everything can be connected
  function mst(nodes, obs, roads) {
    const u = nodes.map((_, i) => i), edges = [];
    roads.forEach(([a, b]) => { u[find(u, a)] = find(u, b); });
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) if (!blocked(nodes, obs, i, j)) edges.push([cost(nodes[i], nodes[j]), i, j]);
    edges.sort((x, y) => x[0] - y[0]); let total = 0;
    for (const [c, i, j] of edges) { const a = find(u, i), b = find(u, j); if (a !== b) { u[a] = b; total += c; } }
    return { total, connected: nodes.every((_, i) => find(u, i) === find(u, 0)) };
  }
  function components(n, roads) { const u = Array.from({ length: n }, (_, i) => i); roads.forEach(([a, b]) => { u[find(u, a)] = find(u, b); }); return u.map((_, i) => find(u, i)); }
  const roadsCost = (nodes, roads) => roads.reduce((s, [a, b]) => s + cost(nodes[a], nodes[b]), 0);
  // Summarize the current network for the HUD and other game screens.
  function networkStats(nodes, roads) {
    const groups = components(nodes.length, roads);
    const linked = nodes.length ? groups.filter(group => group === groups[0]).length : 0;
    return { roadCount: roads.length, totalCost: roadsCost(nodes, roads), linked, total: nodes.length, connected: linked === nodes.length };
  }
  // Shared validation keeps the build action and its live preview consistent.
  function roadProblem(nodes, obs, i, j, roads, currentCost, budget, cap) {
    if (!Number.isInteger(i) || !Number.isInteger(j) || i < 0 || j < 0 || i >= nodes.length || j >= nodes.length) return 'Choose two valid settlements';
    if (i === j) return 'Choose two different settlements';
    if (roads.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) return 'Those settlements are already linked';
    const obstruction = blocked(nodes, obs, i, j);
    if (obstruction) return obstruction;
    const price = cost(nodes[i], nodes[j]);
    if (cap && currentCost + price > budget) return `Over budget: this road costs ${price}, only ${budget - currentCost} left.`;
    return null;
  }
  function starRating(actualCost, optimalCost) {
    if (!Number.isFinite(actualCost) || !Number.isFinite(optimalCost) || optimalCost < 0 || actualCost < 0) return 0;
    return actualCost <= optimalCost ? 3 : actualCost <= optimalCost * 1.1 ? 2 : 1;
  }
  const budgetFor = (lv, nodes) => Math.ceil(mst(nodes, lv.obs, []).total * lv.factor);
  return { LEVELS, NR, SHIFT_EVERY, cost, blocked, mst, components, roadsCost, networkStats, starRating, budgetFor, ptSegDist, roadProblem };
})();
if (typeof module !== 'undefined') module.exports = RP;
