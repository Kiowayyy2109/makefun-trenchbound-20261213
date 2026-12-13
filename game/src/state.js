// state.js — run state, seeded RNG, the branching depth map and deck plumbing.
import { REWARD_POOL, RELICS } from './cards.js';

export const bus = { render: () => {} };
let seed = 7;
export function setSeed(n) { seed = (n >>> 0) || 7; }
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
export function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const G = {};
export function freshRun() {
  Object.assign(G, {
    screen: 'title', hp: 72, maxHp: 72, gold: 99, depth: 0, turn: 0,
    deck: [], relics: [], map: [], edges: [], current: null, visited: [],
    combat: null, reward: null, shop: null, event: null, selected: -1,
    log: [], floaters: [], kills: 0, cardsPlayed: 0, showDeck: false,
    message: '', nodeKind: '',
  });
  const starter = ['harpoon', 'harpoon', 'harpoon', 'harpoon', 'hull', 'hull', 'hull', 'hull', 'sonar', 'lure'];
  G.deck = starter.map((id) => ({ id, up: false }));
  buildMap();
}
export function buildMap() {
  G.map = []; G.edges = [];
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    const cols = r === rows - 1 ? 1 : ri(3, 4);
    for (let c = 0; c < cols; c++) {
      let kind = 'battle';
      if (r === rows - 1) kind = 'boss';
      else if (r === 0) kind = 'battle';
      else if (r === 3 && c === 1) kind = 'treasure';
      else if (r === 6) kind = pick(['rest', 'shop', 'battle']);
      else kind = pick(['battle', 'battle', 'battle', 'elite', 'rest', 'shop', 'event']);
      G.map.push({ id: G.map.length, row: r, col: c, cols, kind,
        x: cols === 1 ? 50 : 14 + (72 * c) / (cols - 1) + ri(-3, 3),
        y: 8 + r * 12.2, depthM: 800 + r * 1250 });
    }
  }
  for (const n of G.map) {
    if (n.row === rows - 1) continue;
    const next = G.map.filter((m) => m.row === n.row + 1);
    const sorted = [...next].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
    G.edges.push([n.id, sorted[0].id]);
    if (sorted[1] && rnd() < 0.55) G.edges.push([n.id, sorted[1].id]);
  }
  for (const m of G.map.filter((n) => n.row > 0)) {
    if (!G.edges.some((e) => e[1] === m.id)) {
      const prev = G.map.filter((n) => n.row === m.row - 1)
        .sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
      G.edges.push([prev.id, m.id]);
    }
  }
}
export function availableNodes() {
  if (G.current === null) return G.map.filter((n) => n.row === 0).map((n) => n.id);
  return G.edges.filter((e) => e[0] === G.current).map((e) => e[1]);
}
export function logLine(s) { G.log = [s, ...G.log].slice(0, 5); }
export function addFloater(text, x, y, cls) {
  G.floaters.push({ text, x, y, cls: cls || '', id: Date.now() + Math.random() });
  setTimeout(() => { G.floaters = G.floaters.filter((f) => Date.now() - f.id < 1400); bus.render(); }, 1450);
}
export function rewardChoices(n) {
  const pool = shuffle(REWARD_POOL);
  const rare = pool.filter((id) => ['depthcharge', 'kraken', 'aegis', 'blackwater'].includes(id));
  const out = [];
  if (rare.length && rnd() < 0.4) out.push(rare[0]);
  for (const id of pool) { if (out.length >= n) break; if (!out.includes(id)) out.push(id); }
  return out.slice(0, n).map((id) => ({ id, up: rnd() < 0.15 }));
}
export function grantRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === 'pearl') { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
  logLine('Relic claimed: ' + RELICS[id].name);
}
export function randomRelic() {
  const left = Object.keys(RELICS).filter((id) => !G.relics.includes(id));
  return left.length ? pick(left) : null;
}
export function healPlayer(n) { G.hp = Math.min(G.maxHp, G.hp + n); }
