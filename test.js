// node test.js – sanity checks for levels and cost/connectivity logic
const RP = require('./core.js'); let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
RP.LEVELS.forEach((lv, li) => {
  const states = [lv.nodes.map(n => ({ x: n.x, y: n.y }))];
  if (lv.shift) states.push(lv.nodes.map(n => n.alt ? { x: n.alt.x, y: n.alt.y } : { x: n.x, y: n.y }));
  states.forEach((ns, si) => {
    const m = RP.mst(ns, lv.obs, []);
    ok(m.connected, `L${li + 1} state ${si} not connectable`);
    ns.forEach((n, i) => lv.obs.forEach(r => ok(!(n.x > r.x - 20 && n.x < r.x + r.w + 20 && n.y > r.y - 20 && n.y < r.y + r.h + 20), `L${li + 1} node ${i} inside obstacle`)));
    console.log(`L${li + 1} state ${si}: optimal ${m.total}, budget ${Math.ceil(m.total * lv.factor)}`);
  });
});
ok(RP.cost({ x: 0, y: 0 }, { x: 80, y: 0 }) === 10, 'cost');
ok(RP.blocked([{ x: 0, y: 0 }, { x: 100, y: 0 }], [{ x: 40, y: -10, w: 20, h: 20 }], 0, 1) !== null, 'obstacle block');
ok(RP.mst([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 200, y: 0 }], [], [[0, 1], [1, 2]]).total === 0, 'existing roads free');
console.log(bad ? bad + ' FAILURES' : 'ALL TESTS PASSED'); process.exit(bad ? 1 : 0);
