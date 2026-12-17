// Road Planner (G0094) – UI, input and rendering. Logic lives in core.js.
(() => {
'use strict';
const W = 960, H = 600, LV = RP.LEVELS, NR = RP.NR;
const cv = document.getElementById('c'), ctx = cv.getContext('2d'), ov = document.getElementById('ov'), bar = document.getElementById('bar');
let state = 'menu', level = 0, score = 0, scoreStart = 0, nodes = [], roads = [], sel = null, hover = -1, mouse = { x: 0, y: 0 };
let timeLeft = 0, tries = 0, msg = '', msgT = 0, msgBad = false, shiftT = 0, shiftAnim = 0, shifted = false, unlocked = 1, clock = 0, last = 0, bestScore = 0;
try { bestScore = Math.max(0, +localStorage.getItem('g0094_best') || 0); } catch (e) {}
const roadHistory = [];
function rememberRoads() { roadHistory.push(roads.map(road => road.slice())); if (roadHistory.length > 20) roadHistory.shift(); }
function undoRoad() { if (state !== 'play' || !roadHistory.length) return; roads = roadHistory.pop(); sel = null; say('Last road action undone.'); }
try { unlocked = Math.max(1, +localStorage.getItem('g0094_unlocked') || 1); } catch (e) {}

// ---------- audio (tiny synthesized blips) ----------
let ac, soundEnabled = true;
try { soundEnabled = localStorage.getItem('g0094_sound') !== 'off'; } catch (e) {}
function tone(f, d, type, v, f2) { if (!soundEnabled) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} }
const sfx = { build() { tone(440, .1, 'triangle', .25, 660); }, bad() { tone(160, .2, 'square', .2, 90); }, del() { tone(300, .12, 'sawtooth', .15, 120); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle', .3), i * 110)); }, lose() { tone(220, .5, 'sawtooth', .3, 60); } };

// ---------- helpers ----------
const opt = () => RP.mst(nodes, LV[level].obs, []).total;
const budget = () => RP.budgetFor(LV[level], nodes);
const spent = () => RP.roadsCost(nodes, roads);
const connectedCount = () => { const c = RP.components(nodes.length, roads); return c.filter(x => x === c[0]).length; };
const say = (m, bad) => { msg = m; msgBad = !!bad; msgT = 3; };
const roadIdx = (a, b) => roads.findIndex(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));

function initLevel(i) {
  level = i; const L = LV[i]; scoreStart = score; nodes = L.nodes.map(n => ({ x: n.x, y: n.y, ox: n.x, oy: n.y, alt: n.alt || null, tx: n.x, ty: n.y }));
  roads = []; roadHistory.length = 0; sel = null; hover = -1; timeLeft = L.time; tries = L.tries; shiftT = RP.SHIFT_EVERY; shiftAnim = 0; shifted = false; msgT = 0;
  state = 'play'; bar.hidden = false; ov.hidden = true;
  say(i === 0 ? 'Click a settlement, then another, to build a road between them.' : 'Connect every settlement. Stay within budget.');
}

// ---------- screens ----------
function show(html) { ov.innerHTML = '<div class="card">' + html + '</div>'; ov.hidden = false; }
function menu() { state = 'menu'; bar.hidden = true; show(`<h1>Road Planner</h1><p>Link every settlement with the cheapest road network you can.</p><p>Best score: ${bestScore}</p><div class="row"><button data-act="levels">Play</button><button data-act="help">How to play</button></div>`); }
function levels() { state = 'menu'; bar.hidden = true; show('<h2>Choose a level</h2><div class="row">' + LV.map((l, i) => `<button data-act="go" data-i="${i}" ${i < unlocked ? '' : 'disabled'}>${i + 1}. ${l.name}</button>`).join('') + '</div><div class="row"><button data-act="menu">Back</button></div>'); }
function help() { show(`<h2>How to play</h2><ul>
<li>Click one settlement, then another, to build a road. Cost = road length ÷ 8, rounded.</li>
<li>Roads cannot cross obstacles or pass through other settlements (the preview turns red).</li>
<li>Click a road to demolish it and get the money back. Right-click clears your selection.</li>
<li>Press Check network when all settlements are linked. You win if total cost is within budget.</li>
<li>Cheaper networks earn more score. Timed levels end when the clock runs out; on shifting levels some settlements move every ${RP.SHIFT_EVERY}s.</li>
<li>Keys: Enter checks, P pauses, R restarts, Ctrl+Z undoes the last road action, Esc deselects.</li></ul><div class="row"><button data-act="menu">Back</button></div>`); }
function pause() { if (state === 'play') { state = 'paused'; show('<h2>Paused</h2><div class="row"><button data-act="resume">Resume</button></div>'); } else if (state === 'paused') { state = 'play'; ov.hidden = true; } }
function lose(why) { state = 'lost'; sfx.lose(); show(`<h2>Game over</h2><p>${why}</p><div class="row"><button data-act="restart">Try again</button><button data-act="menu">Menu</button></div>`); }
function check() {
  if (state !== 'play') return; const L = LV[level], n = nodes.length, c = connectedCount(), cost = spent(), b = budget(), o = opt();
  let why = c < n ? `Only ${c} of ${n} settlements are connected.` : cost > b ? `Over budget by ${cost - b}. Demolish costly roads and re-plan.` : '';
  if (why) { score = Math.max(0, score - 50); sfx.bad(); say(why, true); if (L.tries && --tries <= 0) lose('You ran out of checks.'); return; }
  state = 'won'; const stars = RP.starRating(cost, o), bonus = 1000 + (b - cost) * 15 + Math.floor(timeLeft) * 5 + (cost <= o ? 500 : 0); score += bonus; if (score > bestScore) { bestScore = score; try { localStorage.setItem('g0094_best', String(bestScore)); } catch (e) {} } sfx.win();
  const st = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  if (level + 1 < LV.length) { unlocked = Math.max(unlocked, level + 2); try { localStorage.setItem('g0094_unlocked', unlocked); } catch (e) {}
    show(`<h2>Level ${level + 1} complete! ${st}</h2><p>Cost ${cost} of budget ${b} (cheapest possible: ${o}). Bonus ${bonus}. Total score: ${score}</p><div class="row"><button data-act="next">Next level</button><button data-act="restart">Replay</button><button data-act="menu">Menu</button></div>`); }
  else { try { localStorage.setItem('g0094_unlocked', LV.length); } catch (e) {}
    show(`<h1>Master Planner!</h1><p>${st} All four levels connected. Final score: ${score}</p><div class="row"><button data-act="again">Play again</button><button data-act="menu">Menu</button></div>`); }
}
function toggleSound() { soundEnabled = !soundEnabled; try { localStorage.setItem('g0094_sound', soundEnabled ? 'on' : 'off'); } catch (e) {} const button = document.querySelector('[data-act="sound"]'); if (button) button.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off'; say(soundEnabled ? 'Sound enabled.' : 'Sound muted.'); }
const acts = { levels, help, menu, pause, resume: pause, check, undo: undoRoad, sound: toggleSound, go: b => { score = 0; initLevel(+b.dataset.i); }, next: () => initLevel(level + 1),
  restart: () => { if (state !== 'menu') { score = scoreStart; initLevel(level); } }, again: () => { score = 0; initLevel(0); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act](b); });

// ---------- update ----------
function update(dt) {
  clock += dt; msgT -= dt; if (state !== 'play') return; const L = LV[level];
  if (L.time) { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; lose('Time is up!'); return; } }
  if (L.shift) {
    if (shiftAnim > 0) { shiftAnim = Math.max(0, shiftAnim - dt); const k = 1 - shiftAnim; // ease between old and target positions
      nodes.forEach(n => { n.x = n.ox + (n.tx - n.ox) * k; n.y = n.oy + (n.ty - n.oy) * k; });
      if (shiftAnim === 0) { // geometry settled: demolish roads that are no longer legal
        const before = roads.length; roads = roads.filter(([a, b]) => !RP.blocked(nodes, L.obs, a, b)); if (roads.length < before) { sfx.del(); say('The shift destroyed ' + (before - roads.length) + ' road(s).', true); } } }
    else { shiftT -= dt; if (shiftT <= 5 && shiftT > 0 && Math.floor(shiftT + dt) !== Math.floor(shiftT)) say(`Ground shifts in ${Math.ceil(shiftT)}s`, true);
      if (shiftT <= 0) { shiftT = RP.SHIFT_EVERY; shifted = !shifted; shiftAnim = 1; nodes.forEach(n => { n.ox = n.x; n.oy = n.y; if (n.alt) { const src = LV[level].nodes[nodes.indexOf(n)]; n.tx = shifted ? n.alt.x : src.x; n.ty = shifted ? n.alt.y : src.y; } }); } }
  }
}

// ---------- input ----------
function pt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
const nodeAt = p => nodes.findIndex(n => Math.hypot(n.x - p.x, n.y - p.y) <= NR + 6);
cv.addEventListener('pointermove', e => { mouse = pt(e); hover = state === 'play' ? nodeAt(mouse) : -1; });
cv.addEventListener('contextmenu', e => { e.preventDefault(); sel = null; });
cv.addEventListener('click', e => {
  if (state !== 'play') return; const p = pt(e), i = nodeAt(p), L = LV[level];
  if (i >= 0) {
    if (sel === null) { sel = i; return; } if (sel === i) { sel = null; return; }
    const problem = RP.roadProblem(nodes, L.obs, sel, i, roads, spent(), budget(), L.cap);
    if (problem) { sfx.bad(); say(problem, true); return; }
    const c = RP.cost(nodes[sel], nodes[i]);
    rememberRoads(); roads.push([sel, i]); sfx.build(); say(`Road built for ${c}.`); sel = i; return;
  }
  const k = roads.findIndex(([a, b]) => RP.ptSegDist(p, nodes[a], nodes[b]) < 8);
  if (k >= 0) { rememberRoads(); const [a, b] = roads.splice(k, 1)[0]; sfx.del(); say(`Road demolished, ${RP.cost(nodes[a], nodes[b])} refunded.`); } else sel = null;
});
// Keep timed levels from continuing unseen when the player changes tabs.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'play') pause();
});

document.addEventListener('keydown', e => { const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); undoRoad(); }
  else if (k === 'p') pause(); else if (k === 'r' && state !== 'menu') acts.restart(); else if (k === 'enter' && state === 'play') check(); else if (k === 'escape') sel = null; });

// ---------- rendering ----------
const NAMES = 'ABCDEFGHIJ';
function pill(x, y, t, col) { ctx.font = 'bold 12px sans-serif'; const w = ctx.measureText(t).width + 10; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - 9, w, 18, 9) : ctx.rect(x - w / 2, y - 9, w, 18); ctx.fill();
  ctx.fillStyle = '#0e2a2f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + 1); }
function line(a, b, w, col, dash) { ctx.setLineDash(dash || []); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]); }
function draw() {
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#1d4a3a'; ctx.fillRect(0, 0, W, H);
  if (!nodes.length) { ctx.fillStyle = '#0e2a2f'; ctx.fillRect(0, 0, W, H); return; }
  ctx.strokeStyle = '#ffffff10'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 60; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  LV[level].obs.forEach(r => { ctx.fillStyle = '#2b6cb0'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = '#8fc4ff'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.fillStyle = '#d6ebff'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('lake', r.x + r.w / 2, r.y + r.h / 2); });
  roads.forEach(([a, b]) => { line(nodes[a], nodes[b], 10, '#3a3f47'); line(nodes[a], nodes[b], 2, '#ffc247', [8, 8]); });
  roads.forEach(([a, b]) => pill((nodes[a].x + nodes[b].x) / 2, (nodes[a].y + nodes[b].y) / 2, RP.cost(nodes[a], nodes[b]), '#eaf6ee'));
  if (state === 'play' && sel !== null) { // preview of the road about to be built
    if (hover >= 0 && hover !== sel) { const problem = RP.roadProblem(nodes, LV[level].obs, sel, hover, roads, spent(), budget(), LV[level].cap), c = RP.cost(nodes[sel], nodes[hover]), ok = !problem;
      line(nodes[sel], nodes[hover], 6, ok ? '#b7f34a' : '#ff5d5d', [10, 6]); pill((nodes[sel].x + nodes[hover].x) / 2, (nodes[sel].y + nodes[hover].y) / 2 - 18, ok ? 'cost ' + c : problem, ok ? '#b7f34a' : '#ff5d5d'); }
    else line(nodes[sel], mouse, 3, '#ffffff88', [4, 6]); }
  const comp = RP.components(nodes.length, roads);
  nodes.forEach((n, i) => { const linked = comp[i] === comp[0] && roads.length;
    ctx.fillStyle = '#0006'; ctx.beginPath(); ctx.arc(n.x + 3, n.y + 4, NR, 0, 7); ctx.fill();
    ctx.fillStyle = linked ? '#b7f34a' : '#ffc247'; ctx.beginPath(); ctx.arc(n.x, n.y, NR, 0, 7); ctx.fill();
    ctx.lineWidth = i === sel || i === hover ? 5 : 2; ctx.strokeStyle = i === sel ? '#fff' : '#0e2a2f'; ctx.stroke();
    ctx.fillStyle = '#0e2a2f'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(NAMES[i], n.x, n.y + 1);
    if (n.alt && LV[level].shift) { ctx.fillStyle = '#ffffffaa'; ctx.font = '11px sans-serif'; ctx.fillText('moves', n.x, n.y + NR + 11); } });
  // HUD
  const b = budget(), c = spent(), L = LV[level]; ctx.fillStyle = '#16393f'; ctx.fillRect(0, 0, W, 56); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#b7f34a'; ctx.font = '800 20px Georgia,serif'; ctx.fillText(`${level + 1}. ${L.name}`, 16, 28);
  ctx.fillStyle = c > b ? '#ff5d5d' : '#eaf6ee'; ctx.font = 'bold 17px sans-serif'; ctx.fillText(`Cost ${c} / Budget ${b}`, 250, 28);
  ctx.fillStyle = '#eaf6ee'; ctx.fillText(`Linked ${connectedCount()}/${nodes.length}`, 470, 28); ctx.fillText(`Score ${score}`, 600, 28);
  if (L.time) { ctx.fillStyle = timeLeft < 15 ? '#ff5d5d' : '#ffc247'; ctx.fillText(`Time ${Math.ceil(timeLeft)}s`, 720, 28); }
  if (L.tries) { ctx.fillStyle = '#ffc247'; ctx.fillText(`Checks ${tries}`, 820, 28); }
  if (L.shift && state === 'play' && !shiftAnim) { ctx.fillStyle = '#ffffffaa'; ctx.font = '13px sans-serif'; ctx.textAlign = 'right'; ctx.fillText(`next shift ${Math.ceil(shiftT)}s`, W - 12, H - 14); }
  if (msgT > 0) { ctx.fillStyle = msgBad ? '#ff8a8a' : '#eaf6ee'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(msg, 16, H - 16); }
}
function loop(ts) { const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; update(dt); draw(); requestAnimationFrame(loop); }
const soundButton = document.querySelector('[data-act="sound"]'); if (soundButton) soundButton.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';
menu(); requestAnimationFrame(loop);
})();
