// cards.js — every card, relic and trench creature in TRENCHBOUND, as data.
// fx keys: dmg hits block draw energy heal vuln weak rupture strength aoe
// exhaust selfDmg gold thorns. A card with aoe hits all enemies; a card with
// dmg and no aoe needs a clicked target; everything else resolves at once.
export const CARDS = {
  harpoon:    { name: 'Harpoon Shot', cost: 1, type: 'Attack', rarity: 'starter', icon: '➶', hue: 199, text: 'Deal 7 damage.', fx: { dmg: 7 } },
  hull:       { name: 'Pressure Hull', cost: 1, type: 'Skill', rarity: 'starter', icon: '⬢', hue: 210, text: 'Gain 6 Block.', fx: { block: 6 } },
  sonar:      { name: 'Sonar Pulse', cost: 1, type: 'Skill', rarity: 'common', icon: '◎', hue: 174, text: 'Apply 2 Vulnerable. Draw 1.', fx: { vuln: 2, draw: 1 } },
  ink:        { name: 'Ink Cloud', cost: 1, type: 'Skill', rarity: 'common', icon: '☁', hue: 262, text: 'Apply 2 Weak to ALL enemies. Gain 4 Block.', fx: { weak: 2, aoe: 1, block: 4 } },
  lure:       { name: 'Biolume Lure', cost: 0, type: 'Skill', rarity: 'common', icon: '✦', hue: 48, text: 'Gain 1 Energy. Draw 1. Exhaust.', fx: { energy: 1, draw: 1, exhaust: 1 } },
  twin:       { name: 'Twin Barbs', cost: 1, type: 'Attack', rarity: 'common', icon: '⚔', hue: 190, text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 } },
  rupture:    { name: 'Hull Rupture', cost: 1, type: 'Attack', rarity: 'common', icon: '✚', hue: 350, text: 'Deal 5 damage. Apply 3 Rupture.', fx: { dmg: 5, rupture: 3 } },
  vent:       { name: 'Thermal Vent', cost: 1, type: 'Skill', rarity: 'common', icon: '♨', hue: 18, text: 'Heal 5. Gain 5 Block. Exhaust.', fx: { heal: 5, block: 5, exhaust: 1 } },
  ballast:    { name: 'Drop Ballast', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '⬇', hue: 222, text: 'Deal 16 damage to ALL enemies.', fx: { dmg: 16, aoe: 1 } },
  torpedo:    { name: 'Brass Torpedo', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '➤', hue: 36, text: 'Deal 19 damage.', fx: { dmg: 19 } },
  bulkhead:   { name: 'Bulkhead Seal', cost: 2, type: 'Skill', rarity: 'uncommon', icon: '▣', hue: 205, text: 'Gain 14 Block.', fx: { block: 14 } },
  current:    { name: 'Riding the Current', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '≋', hue: 186, text: 'Draw 3 cards.', fx: { draw: 3 } },
  overclock:  { name: 'Overclock Reactor', cost: 1, type: 'Power', rarity: 'uncommon', icon: '⚙', hue: 280, text: 'Gain 2 Strength.', fx: { strength: 2 } },
  siphon:     { name: 'Siphon Jet', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '↯', hue: 160, text: 'Deal 8 damage. Heal 3.', fx: { dmg: 8, heal: 3 } },
  depthcharge:{ name: 'Depth Charge', cost: 3, type: 'Attack', rarity: 'rare', icon: '✹', hue: 8, text: 'Deal 24 damage to ALL. Apply 2 Vulnerable to ALL.', fx: { dmg: 24, aoe: 1, vuln: 2 } },
  kraken:     { name: 'Kraken Grasp', cost: 2, type: 'Attack', rarity: 'rare', icon: '♆', hue: 268, text: 'Deal 12 damage. Apply 3 Weak and 3 Vulnerable.', fx: { dmg: 12, weak: 3, vuln: 3 } },
  aegis:      { name: 'Abyssal Aegis', cost: 2, type: 'Power', rarity: 'rare', icon: '⛨', hue: 196, text: 'Gain 10 Block and 1 Strength. Draw 2.', fx: { block: 10, strength: 1, draw: 2 } },
  blackwater: { name: 'Blackwater Surge', cost: 0, type: 'Attack', rarity: 'rare', icon: '◉', hue: 240, text: 'Deal 9 damage. Lose 3 HP.', fx: { dmg: 9, selfDmg: 3 } },
  salvage:    { name: 'Salvage Winch', cost: 1, type: 'Skill', rarity: 'common', icon: '⚓', hue: 44, text: 'Gain 18 gold. Draw 1. Exhaust.', fx: { gold: 18, draw: 1, exhaust: 1 } },
  spines:     { name: 'Glass Spines', cost: 1, type: 'Power', rarity: 'uncommon', icon: '✧', hue: 150, text: 'Gain 4 Thorns this combat.', fx: { thorns: 4 } },
};
export const REWARD_POOL = ['sonar', 'ink', 'lure', 'twin', 'rupture', 'vent', 'salvage',
  'ballast', 'torpedo', 'bulkhead', 'current', 'overclock', 'siphon', 'spines',
  'depthcharge', 'kraken', 'aegis', 'blackwater'];

export const RELICS = {
  compass:  { name: 'Brass Compass', icon: '✜', text: 'Start each combat with 6 Block.' },
  battery:  { name: 'Radium Battery', icon: '⚡', text: '+1 Energy on turn 1 of each combat.' },
  gill:     { name: 'Golden Gill', icon: '❧', text: 'Heal 4 HP after every victory.' },
  lens:     { name: 'Abyssal Lens', icon: '◐', text: 'Draw 1 extra card each turn.' },
  anchor:   { name: 'Iron Anchor', icon: '⚓', text: 'Start each combat with 1 Strength.' },
  pearl:    { name: 'Pressure Pearl', icon: '●', text: '+12 Max HP. Heal 12 now.' },
  barnacle: { name: 'Barnacle Crown', icon: '♛', text: 'Attackers take 3 damage back.' },
  chart:    { name: 'Drowned Chart', icon: '▦', text: 'Gain 25% more gold from victories.' },
};

export const ENEMIES = {
  lantern:  { name: 'Lantern Fry', icon: '✦', hue: 46, hp: [22, 28], moves: [
    { kind: 'attack', amt: 6, label: 'Nip' }, { kind: 'attack', amt: 8, label: 'Lunge' }, { kind: 'buff', amt: 2, label: 'Glow Brighter' }] },
  gulper:   { name: 'Gulper Eel', icon: '∿', hue: 150, hp: [34, 42], moves: [
    { kind: 'attack', amt: 9, label: 'Snap' }, { kind: 'attack', amt: 13, label: 'Swallow Whole' }, { kind: 'block', amt: 10, label: 'Coil' }] },
  vampire:  { name: 'Vampire Squid', icon: '♆', hue: 340, hp: [30, 38], moves: [
    { kind: 'attack', amt: 7, label: 'Cloak Lash' }, { kind: 'debuff', amt: 1, label: 'Ink Blind' }, { kind: 'attack', amt: 11, label: 'Drain' }] },
  revenant: { name: 'Brine Revenant', icon: '☠', hue: 190, hp: [44, 54], moves: [
    { kind: 'attack', amt: 11, label: 'Drowned Cutlass' }, { kind: 'block', amt: 12, label: 'Wreck Shield' }, { kind: 'attack', amt: 15, label: 'Keelhaul' }] },
  isopod:   { name: 'Giant Isopod', icon: '⬢', hue: 96, hp: [52, 62], moves: [
    { kind: 'block', amt: 14, label: 'Shell Up' }, { kind: 'attack', amt: 12, label: 'Crush' }, { kind: 'buff', amt: 3, label: 'Moult' }] },
  matriarch:{ name: 'THE ANGLER MATRIARCH', icon: '♛', hue: 28, hp: [148, 148], boss: 1, moves: [
    { kind: 'attack', amt: 16, label: 'Lure & Devour' }, { kind: 'debuff', amt: 1, label: 'Hypnotic Lure' },
    { kind: 'attack', amt: 10, hits: 2, label: 'Fang Cascade' }, { kind: 'buff', amt: 3, label: 'Brood Frenzy' },
    { kind: 'attack', amt: 22, label: 'Abyssal Maw' }] },
};
export const ENCOUNTERS = {
  battle: [['lantern', 'lantern'], ['gulper'], ['vampire', 'lantern'], ['gulper', 'lantern'], ['revenant'], ['vampire', 'vampire']],
  elite: [['isopod'], ['revenant', 'vampire'], ['gulper', 'gulper']],
  boss: [['matriarch']],
};
export function cardDef(inst) { return CARDS[inst.id]; }
export function upgradedText(inst) {
  const c = CARDS[inst.id];
  if (!inst.up) return c.text;
  return c.text.replace(/\d+/g, (n) => String(Number(n) + 3));
}
export function fxOf(inst) {
  const fx = { ...CARDS[inst.id].fx };
  if (inst.up) {
    if (fx.dmg) fx.dmg += 3;
    if (fx.block) fx.block += 3;
    if (fx.heal) fx.heal += 3;
    if (fx.rupture) fx.rupture += 2;
  }
  return fx;
}
