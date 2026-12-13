// main.js — boot, input (mouse + keyboard), node entry (battle / elite /
// rest / shop / event / treasure / boss) and deterministic screenshot setups.
import { G, bus, freshRun, setSeed, pick, ri, logLine, healPlayer, grantRelic, randomRelic, rewardChoices } from './state.js';
import { startCombat, playCard, endTurn, claimRewardCard, needsTarget } from './combat.js';
import { render } from './render.js';
import { CARDS } from './cards.js';

bus.render = render;
const params = new URLSearchParams(location.search);
setSeed(Number(params.get('seed')) || ri(1, 999999));
freshRun();

const EVENTS = [
  { text: 'A drowned chapel bell tolls once, though nothing moves. Inside the bell: a pearl the size of a fist, and a warning scratched in brass.',
    options: [
      { label: 'Take the pearl (+12 Max HP, lose 6 HP)', run: () => { grantRelic('pearl'); G.hp = Math.max(1, G.hp - 6); } },
      { label: 'Ring it properly (gain 60 gold)', run: () => { G.gold += 60; } },
      { label: 'Leave the dead their bell', run: () => healPlayer(8) }] },
  { text: 'A rival bathyscaphe, long dark, drifts across your lights. Its cargo hatch is still sealed; its logbook floats free.',
    options: [
      { label: 'Force the hatch (gain a rare card, lose 8 HP)', run: () => { G.deck.push(pick(rewardChoices(3))); G.hp = Math.max(1, G.hp - 8); } },
      { label: 'Read the logbook (upgrade 2 cards)', run: () => upgradeRandom(2) },
      { label: 'Salvage the brass (gain 45 gold)', run: () => { G.gold += 45; } }] },
  { text: 'A forest of glass sponges, each holding a trapped, glowing fish. The fish watch you. The sponges hum.',
    options: [
      { label: 'Free the fish (heal 18 HP)', run: () => healPlayer(18) },
      { label: 'Harvest the glow (gain a relic, lose 10 HP)', run: () => { grantRelic(randomRelic()); G.hp = Math.max(1, G.hp - 10); } },
      { label: 'Drift on in silence', run: () => {} }] },
];
function upgradeRandom(n) {
  const plain = G.deck.filter((c) => !c.up);
  for (let i = 0; i < n && plain.length; i++) {
    const c = plain.splice(Math.floor(Math.random() * plain.length), 1)[0];
    c.up = true; logLine('Upgraded ' + CARDS[c.id].name + '+.');
  }
}
function enterNode(id) {
  const node = G.map[id];
  G.current = id; G.visited.push(id); G.depth = node.row; G.nodeKind = node.kind;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startCombat(node.kind);
  else if (node.kind === 'rest') G.screen = 'rest';
  else if (node.kind === 'shop') {
    G.shop = { cards: rewardChoices(3).map((inst) => ({ inst, price: ri(45, 85), sold: false })),
      relic: randomRelic(), relicSold: false, removed: false };
    G.screen = 'shop';
  } else if (node.kind === 'event') { G.event = pick(EVENTS); G.screen = 'event'; }
  else if (node.kind === 'treasure') {
    const relic = randomRelic(); grantRelic(relic); G.gold += 40;
    G.reward = { gold: 40, cards: rewardChoices(3), relic: null, taken: false };
    G.screen = 'reward'; logLine('Sunken cache opened!');
  }
  render();
}
function onAction(action, i) {
  if (action === 'start' || action === 'restart') { freshRun(); G.screen = 'map'; }
  else if (action === 'node') { enterNode(i); return; }
  else if (action === 'card') {
    const inst = G.combat && G.combat.hand[i];
    if (inst && needsTarget(inst) && G.combat.enemies.filter((e) => e.hp > 0).length > 1) { G.selected = i; }
    else if (inst) { const t = G.combat.enemies.findIndex((e) => e.hp > 0); playCard(i, t); return; }
  }
  else if (action === 'enemy') { if (G.selected >= 0) { playCard(G.selected, i); return; } }
  else if (action === 'end') { endTurn(); return; }
  else if (action === 'reward') { claimRewardCard(i); return; }
  else if (action === 'rest-heal') { healPlayer(22); G.screen = 'map'; }
  else if (action === 'rest-upgrade') { upgradeRandom(1); G.screen = 'map'; }
  else if (action === 'buy-card') {
    const it = G.shop.cards[i];
    if (it && !it.sold && G.gold >= it.price) { G.gold -= it.price; it.sold = true; G.deck.push(it.inst); }
  }
  else if (action === 'buy-relic') {
    if (G.shop.relic && !G.shop.relicSold && G.gold >= 110) { G.gold -= 110; G.shop.relicSold = true; grantRelic(G.shop.relic); }
  }
  else if (action === 'buy-remove') {
    if (!G.shop.removed && G.gold >= 50) {
      const idx = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
      if (idx >= 0) { G.gold -= 50; G.shop.removed = true; G.deck.splice(idx, 1); }
    }
  }
  else if (action === 'leave') G.screen = 'map';
  else if (action === 'event') { G.event.options[i].run(); G.screen = 'map'; }
  else if (action === 'deck') G.showDeck = !G.showDeck;
  render();
}
document.getElementById('app').addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  onAction(el.dataset.action, Number(el.dataset.i));
});
document.addEventListener('keydown', (ev) => {
  if (G.screen === 'combat') {
    if (ev.key >= '1' && ev.key <= '9') onAction('card', Number(ev.key) - 1);
    else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); endTurn(); }
    else if (ev.key === 'Escape') { G.selected = -1; render(); }
  } else if (ev.key === 'Enter' && (G.screen === 'title' || G.screen === 'win' || G.screen === 'over')) onAction('start', 0);
});

// Deterministic screenshot setups: real game states, staged for the dossier.
function stageRun() {
  G.hp = 58; G.maxHp = 84; G.gold = 187; G.kills = 9; G.cardsPlayed = 41;
  G.deck = ['harpoon', 'harpoon', 'hull', 'hull', 'sonar', 'lure', 'twin', 'rupture', 'ink', 'torpedo', 'bulkhead', 'current', 'overclock', 'ballast', 'vent', 'kraken']
    .map((id, i) => ({ id, up: i % 5 === 0 }));
  G.relics = ['compass', 'battery', 'lens', 'barnacle'];
  const path = [0];
  let cur = G.map.find((n) => n.row === 0);
  G.visited = [cur.id]; G.current = cur.id;
  for (let r = 1; r <= 3; r++) {
    const nextId = G.edges.find((e) => e[0] === cur.id)[1];
    cur = G.map[nextId]; G.visited.push(cur.id); G.current = cur.id; path.push(cur.id);
  }
  G.depth = 3;
}
function shotSetup(name) {
  stageRun();
  if (name === 'map') { G.screen = 'map'; return; }
  if (name === 'reward') {
    G.reward = { gold: 47, cards: [{ id: 'depthcharge', up: false }, { id: 'aegis', up: true }, { id: 'kraken', up: false }], relic: 'anchor', taken: false };
    G.screen = 'reward'; return;
  }
  startCombat(name === 'boss' ? 'boss' : 'elite');
  const c = G.combat;
  if (name === 'boss') {
    G.hp = 44; c.enemies[0].hp = 96; c.enemies[0].vuln = 2; c.enemies[0].rupture = 4; c.enemies[0].strength = 3;
    c.hand = [{ id: 'depthcharge', up: true }, { id: 'kraken', up: false }, { id: 'bulkhead', up: true }, { id: 'lure', up: false }, { id: 'torpedo', up: true }];
    c.block = 14; c.strength = 2; c.energy = 4; c.turn = 6;
    G.log = ['The Matriarch is Vulnerable — strike now!', 'Played Sonar Pulse.', 'Rupture ticks for 4.'];
    G.floaters = [{ text: '-27', x: 66, y: 26, cls: 'crit', id: 1 }, { text: '+14 BLOCK', x: 20, y: 48, cls: 'block', id: 2 }];
  } else {
    c.enemies = c.enemies.slice(0, 2);
    if (c.enemies.length < 2) startCombat('battle');
    const cc = G.combat;
    cc.enemies[0].hp = Math.floor(cc.enemies[0].max * 0.62); cc.enemies[0].vuln = 2; cc.enemies[0].rupture = 3;
    if (cc.enemies[1]) { cc.enemies[1].weak = 2; cc.enemies[1].block = 8; }
    cc.hand = [{ id: 'torpedo', up: true }, { id: 'ink', up: false }, { id: 'twin', up: false }, { id: 'bulkhead', up: false }, { id: 'lure', up: true }];
    cc.block = 11; cc.strength = 1; cc.energy = 3; cc.turn = 3;
    G.log = ['Sonar Pulse: Vulnerable applied.', 'Played Twin Barbs twice into the glow.', 'Hostiles on sonar!'];
    G.floaters = [{ text: '-16', x: 60, y: 28, cls: 'dmg', id: 1 }, { text: 'RUPTURE -3', x: 60, y: 20, cls: 'dmg', id: 2 }, { text: '+11 BLOCK', x: 20, y: 48, cls: 'block', id: 3 }];
  }
  G.screen = 'combat';
}
const shot = params.get('shot');
if (shot) shotSetup(shot);
render();
