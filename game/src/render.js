// render.js — every screen of the descent: title, depth map, combat with
// intents and a fanned hand, rewards, rest vent, wreck shop, events, endings.
import { CARDS, RELICS, upgradedText } from './cards.js';
import { G, availableNodes } from './state.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function cardHtml(inst, opts) {
  const o = opts || {};
  const c = CARDS[inst.id];
  const afford = o.energy === undefined || c.cost <= o.energy;
  return '<div class="card rarity-' + c.rarity + (o.selected ? ' selected' : '') + (afford ? '' : ' unaffordable') + '" ' +
    (o.action ? 'data-action="' + o.action + '" data-i="' + o.i + '"' : '') +
    ' style="--hue:' + c.hue + ';transform:rotate(' + (o.rot || 0) + 'deg) translateY(' + (o.lift || 0) + 'px)" title="' + esc(c.name) + '">' +
    '<div class="cost">' + c.cost + '</div><div class="card-name">' + esc(c.name) + (inst.up ? '+' : '') + '</div>' +
    '<div class="card-art">' + c.icon + '</div><div class="card-type">' + c.type + ' · ' + c.rarity + '</div>' +
    '<div class="card-text">' + esc(upgradedText(inst)) + '</div>' +
    (o.key ? '<div class="card-key">' + o.key + '</div>' : '') + '</div>';
}
function hud() {
  const depthM = G.current !== null ? G.map[G.current].depthM : 800;
  return '<header class="hud"><div class="brand">♆ TRENCHBOUND</div>' +
    '<div class="pill hp">♥ ' + G.hp + ' / ' + G.maxHp + '</div>' +
    '<div class="pill gold">◉ ' + G.gold + ' gold</div>' +
    '<div class="pill depth">▼ ' + depthM.toLocaleString('en-US') + ' m</div>' +
    '<button class="pill btn" data-action="deck">▦ Deck (' + G.deck.length + ')</button>' +
    '<div class="relics">' + G.relics.map((id) => '<span class="relic" title="' + esc(RELICS[id].name + ' — ' + RELICS[id].text) + '">' + RELICS[id].icon + '</span>').join('') + '</div>' +
    (G.relics.length ? '<div class="relic-names">' + G.relics.map((id) => esc(RELICS[id].name)).join(' · ') + '</div>' : '') +
    '</header>';
}
function intentHtml(e) {
  const m = e.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    let amt = m.amt + e.strength;
    if (e.weak > 0) amt = Math.floor(amt * 0.75);
    return '<div class="intent attack">⚔ ' + m.label + ': ' + amt + (m.hits ? ' × ' + m.hits : '') + ' dmg</div>';
  }
  if (m.kind === 'block') return '<div class="intent block">⛨ ' + m.label + ': +' + m.amt + ' Block</div>';
  if (m.kind === 'buff') return '<div class="intent buff">▲ ' + m.label + ': +' + m.amt + ' Strength</div>';
  return '<div class="intent debuff">◎ ' + m.label + ': Weak + Vulnerable</div>';
}
function statusPills(e) {
  const p = [];
  if (e.block) p.push('<span class="st block">⛨ ' + e.block + ' Block</span>');
  if (e.strength) p.push('<span class="st str">▲ ' + e.strength + ' Strength</span>');
  if (e.vuln) p.push('<span class="st vuln">◎ ' + e.vuln + ' Vulnerable</span>');
  if (e.weak) p.push('<span class="st weak">▽ ' + e.weak + ' Weak</span>');
  if (e.rupture) p.push('<span class="st rupt">✚ ' + e.rupture + ' Rupture</span>');
  return p.join('');
}
function combatHtml() {
  const c = G.combat;
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return '<div class="enemy dead"><div class="enemy-art">☠</div><div class="enemy-name">' + esc(e.def.name) + '</div><div class="sunk">SUNK</div></div>';
    const pct = Math.max(0, Math.round((100 * e.hp) / e.max));
    return '<div class="enemy' + (e.def.boss ? ' boss' : '') + (G.selected >= 0 ? ' targetable' : '') + '" data-action="enemy" data-i="' + i + '" style="--hue:' + e.def.hue + '">' +
      intentHtml(e) +
      '<div class="enemy-art">' + e.def.icon + '</div>' +
      '<div class="enemy-name">' + esc(e.def.name) + '</div>' +
      '<div class="hpbar"><div class="hpfill" style="width:' + pct + '%"></div><span>' + e.hp + ' / ' + e.max + ' HP</span></div>' +
      '<div class="statuses">' + statusPills(e) + '</div></div>';
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    action: 'card', i, energy: c.energy, selected: G.selected === i,
    rot: n > 1 ? (i - (n - 1) / 2) * 4 : 0, lift: n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0, key: i + 1,
  })).join('');
  const pStatus = [];
  if (c.block) pStatus.push('<span class="st block">⛨ ' + c.block + ' Block</span>');
  if (c.strength) pStatus.push('<span class="st str">▲ ' + c.strength + ' Strength</span>');
  if (c.thorns) pStatus.push('<span class="st">✧ ' + c.thorns + ' Thorns</span>');
  if (c.weak) pStatus.push('<span class="st weak">▽ Weak</span>');
  if (c.vuln) pStatus.push('<span class="st vuln">◎ Vulnerable</span>');
  return '<section class="combat"><div class="combat-top">' +
    '<div class="hero"><div class="hero-art">⚓</div><div class="hero-name">BATHYSCAPHE “MOTH”</div>' +
    '<div class="hpbar hero-hp"><div class="hpfill" style="width:' + Math.round((100 * G.hp) / G.maxHp) + '%"></div><span>' + G.hp + ' / ' + G.maxHp + ' HP</span></div>' +
    '<div class="statuses">' + pStatus.join('') + '</div></div>' +
    '<div class="enemies">' + enemies + '</div></div>' +
    (G.selected >= 0 ? '<div class="target-hint">Choose a target for ' + esc(CARDS[c.hand[G.selected].id].name) + ' — click an enemy (Esc to cancel)</div>' : '') +
    '<div class="combat-bottom"><div class="pile">▦ Draw<br><b>' + c.draw.length + '</b></div>' +
    '<div class="energy"><div class="energy-orb">' + c.energy + '<small>/ ' + c.maxEnergy + '</small></div><div class="energy-label">ENERGY</div>' +
    '<div class="turn-label">Turn ' + c.turn + '</div></div>' +
    '<div class="hand">' + hand + '</div>' +
    '<div class="side"><button class="end-turn" data-action="end">END TURN ▸<small>E / Space</small></button>' +
    '<div class="pile">♻ Discard <b>' + c.discard.length + '</b> · Exhaust <b>' + c.exhaust.length + '</b></div></div></div>' +
    '<div class="log">' + G.log.map(esc).join(' &nbsp;·&nbsp; ') + '</div></section>';
}
const NODE_ICON = { battle: '⚔', elite: '♛', rest: '♨', shop: '◉', event: '?', treasure: '✦', boss: '☠' };
const NODE_NAME = { battle: 'Battle', elite: 'ELITE', rest: 'Thermal Vent (Rest)', shop: 'Wreck Merchant', event: 'Unknown Signal', treasure: 'Sunken Cache', boss: 'THE ANGLER MATRIARCH' };
function mapHtml() {
  const avail = availableNodes();
  const lines = G.edges.map(([a, b]) => {
    const A = G.map[a]; const B = G.map[b];
    const lit = G.visited.includes(a) && (G.visited.includes(b) || avail.includes(b));
    return '<line x1="' + A.x + '" y1="' + A.y + '" x2="' + B.x + '" y2="' + B.y + '" class="edge' + (lit ? ' lit' : '') + '"/>';
  }).join('');
  const nodes = G.map.map((nd) => {
    const cls = ['node', nd.kind, G.visited.includes(nd.id) ? 'visited' : '', avail.includes(nd.id) ? 'available' : '', G.current === nd.id ? 'here' : ''].join(' ');
    return '<button class="' + cls + '" style="left:' + nd.x + '%;top:' + nd.y + '%" ' +
      (avail.includes(nd.id) ? 'data-action="node" data-i="' + nd.id + '"' : 'disabled') +
      ' title="' + NODE_NAME[nd.kind] + ' — ' + nd.depthM.toLocaleString('en-US') + ' m">' + NODE_ICON[nd.kind] +
      '<span class="node-label">' + NODE_NAME[nd.kind] + '</span></button>';
  }).join('');
  return '<section class="map-wrap"><h2>▼ THE DESCENT — choose your next depth</h2>' +
    '<p class="sub">800 m to the trench floor at 10,550 m. Every node is a room: fight, rest, trade, gamble — the Matriarch waits below.</p>' +
    '<div class="map"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>' + nodes + '</div>' +
    '<div class="legend">' + Object.keys(NODE_ICON).map((k) => '<span>' + NODE_ICON[k] + ' ' + NODE_NAME[k] + '</span>').join('') + '</div></section>';
}
function rewardHtml() {
  const r = G.reward;
  return '<section class="panel"><h2>✦ VICTORY — salvage secured</h2>' +
    '<p class="sub">+' + r.gold + ' gold' + (r.relic ? ' · Relic: <b>' + esc(RELICS[r.relic].name) + '</b> — ' + esc(RELICS[r.relic].text) : '') + '. Draft one card into your deck:</p>' +
    '<div class="choices">' + r.cards.map((inst, i) => cardHtml(inst, { action: 'reward', i })).join('') + '</div>' +
    '<button class="big-btn ghost" data-action="reward" data-i="-1">Skip — keep the deck lean ▸</button></section>';
}
function restHtml() {
  return '<section class="panel"><h2>♨ THERMAL VENT</h2><p class="sub">Warm water, black smokers, a moment to breathe at depth. Choose one:</p>' +
    '<div class="choices col"><button class="big-btn" data-action="rest-heal">Rest — heal 22 HP (now ' + G.hp + ' / ' + G.maxHp + ')</button>' +
    '<button class="big-btn" data-action="rest-upgrade">Forge — upgrade a random card (+)</button></div></section>';
}
function shopHtml() {
  const s = G.shop;
  return '<section class="panel"><h2>◉ THE WRECK MERCHANT</h2><p class="sub">“Everything drowned is for sale, diver.” You carry ' + G.gold + ' gold.</p>' +
    '<div class="choices">' + s.cards.map((it, i) => '<div class="shop-item">' + cardHtml(it.inst, {}) +
      '<button class="buy" data-action="buy-card" data-i="' + i + '"' + (it.sold || G.gold < it.price ? ' disabled' : '') + '>' + (it.sold ? 'SOLD' : 'Buy · ' + it.price + ' gold') + '</button></div>').join('') + '</div>' +
    '<div class="choices col">' +
    (s.relic ? '<button class="big-btn" data-action="buy-relic"' + (s.relicSold || G.gold < 110 ? ' disabled' : '') + '>Relic: ' + esc(RELICS[s.relic].name) + ' — ' + esc(RELICS[s.relic].text) + ' · 110 gold' + (s.relicSold ? ' (SOLD)' : '') + '</button>' : '') +
    '<button class="big-btn ghost" data-action="buy-remove"' + (s.removed || G.gold < 50 ? ' disabled' : '') + '>Scuttle a random starter card · 50 gold</button>' +
    '<button class="big-btn" data-action="leave">Leave the wreck ▸</button></div></section>';
}
function eventHtml() {
  const e = G.event;
  return '<section class="panel"><h2>? UNKNOWN SIGNAL</h2><p class="sub big-text">' + esc(e.text) + '</p>' +
    '<div class="choices col">' + e.options.map((o, i) => '<button class="big-btn" data-action="event" data-i="' + i + '">' + esc(o.label) + '</button>').join('') + '</div></section>';
}
function titleHtml() {
  return '<section class="title"><div class="title-icon">♆</div><h1>TRENCHBOUND</h1><div class="subtitle">— THE DROWNED DECK —</div>' +
    '<p class="pitch">Pilot the brass bathyscaphe <b>“Moth”</b> down a branching trench map. Fight gulper eels and vampire squid with harpoon, sonar and pressure-hull cards — every enemy shows its <b>intent</b> before it strikes. Draft cards, claim relics, rest at thermal vents, and face <b>The Angler Matriarch</b> at 10,550 metres.</p>' +
    '<div class="how"><span>⚔ Click a card, then a target</span><span>⚡ 3 Energy per turn</span><span>⛨ Block stops damage</span><span>1–9 / E / Esc keys</span></div>' +
    '<button class="big-btn start" data-action="start">▼ BEGIN THE DESCENT</button>' +
    '<p class="sub">A complete roguelike deckbuilder · every run reshuffles the trench · death is permanent, the deck is yours</p></section>';
}
function endHtml(win) {
  return '<section class="panel end"><div class="title-icon">' + (win ? '✦' : '☠') + '</div>' +
    '<h2>' + (win ? 'YOU SURFACE WITH THE DROWNED CROWN' : 'THE TRENCH KEEPS THE MOTH') + '</h2>' +
    '<p class="sub big-text">' + (win ? 'The Matriarch sinks, her lure still glowing. Ballast blown, the Moth rises through a cathedral of bioluminescence toward dawn.' :
      'Hull breach at depth. The cards drift down like snow, and something below begins to collect them.') + '</p>' +
    '<div class="stats"><span>Kills <b>' + G.kills + '</b></span><span>Cards played <b>' + G.cardsPlayed + '</b></span><span>Deck <b>' + G.deck.length + ' cards</b></span><span>Relics <b>' + G.relics.length + '</b></span><span>Gold <b>' + G.gold + '</b></span></div>' +
    '<button class="big-btn start" data-action="restart">↻ NEW DESCENT</button></section>';
}
function deckOverlay() {
  if (!G.showDeck) return '';
  const sorted = [...G.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return '<div class="overlay" data-action="deck"><div class="deck-box"><h2>▦ YOUR DECK (' + G.deck.length + ')</h2>' +
    '<div class="deck-grid">' + sorted.map((inst) => cardHtml(inst, {})).join('') + '</div>' +
    '<p class="sub">Click anywhere to close</p></div></div>';
}
export function render() {
  const app = document.getElementById('app');
  let body = '';
  if (G.screen === 'title') body = titleHtml();
  else if (G.screen === 'map') body = mapHtml();
  else if (G.screen === 'combat') body = combatHtml();
  else if (G.screen === 'reward') body = rewardHtml();
  else if (G.screen === 'rest') body = restHtml();
  else if (G.screen === 'shop') body = shopHtml();
  else if (G.screen === 'event') body = eventHtml();
  else if (G.screen === 'win') body = endHtml(true);
  else if (G.screen === 'over') body = endHtml(false);
  const floaters = G.floaters.map((f) => '<div class="floater ' + f.cls + '" style="left:' + f.x + '%;top:' + f.y + '%">' + esc(f.text) + '</div>').join('');
  app.innerHTML = '<div class="bubbles"></div>' + (G.screen === 'title' ? '' : hud()) + body + floaters + deckOverlay();
  const st = document.getElementById('status');
  if (st) st.textContent = 'Trenchbound, screen ' + G.screen + ', HP ' + G.hp + ' of ' + G.maxHp;
}
