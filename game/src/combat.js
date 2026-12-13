// combat.js — turn-based card combat: energy, block, intents, statuses,
// relic triggers, rewards. The heart of the descent.
import { CARDS, ENEMIES, ENCOUNTERS, fxOf } from './cards.js';
import { G, bus, pick, ri, shuffle, logLine, addFloater, rewardChoices, randomRelic, grantRelic, healPlayer } from './state.js';

export function startCombat(kind) {
  const ids = pick(ENCOUNTERS[kind] || ENCOUNTERS.battle);
  const scale = 1 + G.depth * 0.06;
  G.combat = {
    kind, turn: 1, energy: 3, maxEnergy: 3, block: 0, strength: 0, thorns: 0,
    weak: 0, vuln: 0, hand: [], draw: shuffle(G.deck), discard: [], exhaust: [],
    enemies: ids.map((id) => {
      const d = ENEMIES[id];
      const hp = Math.round(ri(d.hp[0], d.hp[1]) * (d.boss ? 1 : scale));
      return { id, def: d, hp, max: hp, block: 0, strength: 0, vuln: 0, weak: 0, rupture: 0, intent: null, moveIdx: ri(0, d.moves.length - 1) };
    }),
  };
  if (G.relics.includes('compass')) G.combat.block += 6;
  if (G.relics.includes('battery')) G.combat.energy += 1;
  if (G.relics.includes('anchor')) G.combat.strength += 1;
  if (G.relics.includes('barnacle')) G.combat.thorns += 3;
  for (const e of G.combat.enemies) rollIntent(e);
  drawCards(5 + (G.relics.includes('lens') ? 1 : 0));
  G.screen = 'combat'; G.selected = -1;
  logLine(kind === 'boss' ? 'The Angler Matriarch rises from the black.' :
    kind === 'elite' ? 'An elite horror blocks the trench!' : 'Hostiles on sonar!');
}
export function rollIntent(e) {
  e.intent = e.def.moves[e.moveIdx % e.def.moves.length];
  e.moveIdx += 1;
}
export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { c.draw = shuffle(c.discard); c.discard = []; }
    if (!c.draw.length || c.hand.length >= 10) return;
    c.hand.push(c.draw.pop());
  }
}
export function needsTarget(inst) {
  const fx = fxOf(inst);
  return Boolean(fx.dmg && !fx.aoe) || Boolean((fx.vuln || fx.weak || fx.rupture) && !fx.aoe && !fx.dmg);
}
function hurtEnemy(e, raw, idx) {
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked; e.hp -= dmg;
  addFloater(blocked && !dmg ? 'BLOCKED' : '-' + dmg, 58 + idx * 17, 30, dmg >= 16 ? 'crit' : 'dmg');
  if (e.hp <= 0) { G.kills += 1; logLine(e.def.name + ' sinks into the dark.'); }
}
function hurtPlayer(raw) {
  const c = G.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked; G.hp -= dmg;
  addFloater(dmg ? '-' + dmg + ' HP' : 'BLOCKED', 22, 42, dmg ? 'hurt' : 'block');
  if (G.hp <= 0) { G.hp = 0; G.screen = 'over'; }
}
export function playCard(handIdx, targetIdx) {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return;
  const inst = c.hand[handIdx];
  if (!inst) return;
  const def = CARDS[inst.id];
  if (def.cost > c.energy) { logLine('Not enough Energy for ' + def.name + '.'); bus.render(); return; }
  const fx = fxOf(inst);
  const alive = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  if (needsTarget(inst) && (targetIdx === undefined || !c.enemies[targetIdx] || c.enemies[targetIdx].hp <= 0)) {
    G.selected = handIdx; bus.render(); return;
  }
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  G.selected = -1; G.cardsPlayed += 1;
  const targets = fx.aoe ? alive : (targetIdx !== undefined && c.enemies[targetIdx] ? [[c.enemies[targetIdx], targetIdx]] : []);
  if (fx.dmg) for (const [e, i] of targets) for (let h = 0; h < (fx.hits || 1); h++) if (e.hp > 0) hurtEnemy(e, fx.dmg + c.strength, i);
  for (const [e] of targets) {
    if (fx.vuln) e.vuln += fx.vuln;
    if (fx.weak) e.weak += fx.weak;
    if (fx.rupture) e.rupture += fx.rupture;
  }
  if (fx.block) { c.block += fx.block; addFloater('+' + fx.block + ' BLOCK', 22, 50, 'block'); }
  if (fx.heal) { healPlayer(fx.heal); addFloater('+' + fx.heal + ' HP', 22, 36, 'heal'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.strength) c.strength += fx.strength;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.gold) { G.gold += fx.gold; addFloater('+' + fx.gold + ' gold', 22, 30, 'gold'); }
  if (fx.selfDmg) hurtPlayer(fx.selfDmg);
  if (fx.draw) drawCards(fx.draw);
  (fx.exhaust ? c.exhaust : c.discard).push(inst);
  logLine('Played ' + def.name + (inst.up ? '+' : '') + '.');
  if (c.enemies.every((e) => e.hp <= 0)) winCombat();
  bus.render();
}
export function endTurn() {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return;
  G.selected = -1;
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies) {
    if (e.hp <= 0 || G.screen !== 'combat') continue;
    const m = e.intent;
    if (m.kind === 'attack') {
      let amt = m.amt + e.strength;
      if (e.weak > 0) amt = Math.floor(amt * 0.75);
      for (let h = 0; h < (m.hits || 1); h++) hurtPlayer(amt);
      if (c.thorns && e.hp > 0) hurtEnemy(e, c.thorns, c.enemies.indexOf(e));
      logLine(e.def.name + ' uses ' + m.label + '.');
    } else if (m.kind === 'block') { e.block += m.amt; logLine(e.def.name + ' gains ' + m.amt + ' Block.'); }
    else if (m.kind === 'buff') { e.strength += m.amt; logLine(e.def.name + ': ' + m.label + ' (+' + m.amt + ' Strength).'); }
    else if (m.kind === 'debuff') { c.weak += 1; c.vuln += 1; logLine(e.def.name + ' blinds you: Weak + Vulnerable.'); }
    if (e.rupture > 0 && e.hp > 0) { e.hp -= e.rupture; addFloater('RUPTURE -' + e.rupture, 62, 24, 'dmg'); e.rupture -= 1; }
    if (e.vuln > 0) e.vuln -= 1;
    if (e.weak > 0) e.weak -= 1;
    rollIntent(e);
  }
  if (G.screen !== 'combat') { bus.render(); return; }
  if (c.enemies.every((e) => e.hp <= 0)) { winCombat(); bus.render(); return; }
  c.turn += 1; c.block = 0; c.energy = c.maxEnergy;
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  drawCards(5 + (G.relics.includes('lens') ? 1 : 0));
  bus.render();
}
export function winCombat() {
  const kind = G.combat.kind;
  let gold = kind === 'boss' ? 120 : kind === 'elite' ? ri(38, 55) : ri(14, 26);
  if (G.relics.includes('chart')) gold = Math.round(gold * 1.25);
  G.gold += gold;
  if (G.relics.includes('gill')) healPlayer(4);
  if (kind === 'boss') { G.screen = 'win'; G.reward = { gold, cards: [], relic: null }; return; }
  G.reward = { gold, cards: rewardChoices(3), relic: kind === 'elite' ? randomRelic() : null, taken: false };
  G.screen = 'reward';
  logLine('Victory! Salvaged ' + gold + ' gold.');
}
export function claimRewardCard(i) {
  if (!G.reward || G.reward.taken) return;
  if (i >= 0 && G.reward.cards[i]) { G.deck.push(G.reward.cards[i]); logLine('Added ' + CARDS[G.reward.cards[i].id].name + ' to your deck.'); }
  if (G.reward.relic) grantRelic(G.reward.relic);
  G.reward.taken = true;
  G.screen = 'map'; G.combat = null;
  bus.render();
}
