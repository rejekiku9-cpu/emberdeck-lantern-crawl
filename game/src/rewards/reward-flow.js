export function buildCombatRewards(floor, rng) {
    const cards = [];
    const rarities = floor >= 6 ? ['rare', 'uncommon', 'common'] : floor >= 3 ? ['uncommon', 'common'] : ['common'];
    const catalog = [
        ...CARD_CATALOG.filter(c => c.rarity === 'common'),
        ...CARD_CATALOG.filter(c => c.rarity === 'uncommon'),
        ...CARD_CATALOG.filter(c => c.rarity === 'rare'),
    ];
    for (let i = 0; i < 3; i++) {
        const filtered = catalog.filter(c => {
            if (rarities.includes('rare') && c.rarity === 'rare') return true;
            if (rarities.includes('uncommon') && c.rarity === 'uncommon') return true;
            if (rarities.includes('common') && c.rarity === 'common') return true;
            return false;
        });
        const card = rng.pick(filtered);
        cards.push({ ...card });
    }
    return { gold: rng.int(50) + 25, cards };
}

const RELIC_CATALOG = [
    { id: 'brass-wick', name: 'Brass Wick', description: 'First card each turn costs 0' },
    { id: 'tallow-charm', name: 'Tallow Charm', description: '+6 Max HP' },
    { id: 'moth-sigil', name: 'Moth Sigil', description: 'Poison deals +1 damage' },
    { id: 'glass-bell', name: 'Glass Bell', description: 'Draw 6 cards first turn' },
    { id: 'ashen-ring', name: 'Ashen Ring', description: 'Heal 3 HP after combat' },
    { id: 'candle-stub', name: 'Candle Stub', description: 'Start combat with 4 Block' },
    { id: 'lamplighter-lens', name: 'Lamplighter Lens', description: 'Vulnerable lasts +1 turn' },
    { id: 'wax-seal', name: 'Wax Seal', description: 'First card each turn costs 0' },
];

export function buildTreasureLoot(rng) {
    if (rng.int(100) < 50) {
        const relics = [...RELIC_CATALOG];
        const idx = rng.int(relics.length);
        return { type: 'relic', relicId: relics[idx].id, name: relics[idx].name };
    }
    return { type: 'gold', gold: rng.int(100) + 50 };
}

export function buildShopStock(rng) {
    const cards = [];
    const catalog = [
        ...CARD_CATALOG.filter(c => c.rarity === 'common'),
        ...CARD_CATALOG.filter(c => c.rarity === 'uncommon'),
        ...CARD_CATALOG.filter(c => c.rarity === 'rare'),
    ];
    for (let i = 0; i < 5; i++) {
        const card = rng.pick(catalog);
        cards.push({ ...card, price: rng.int(50) + 25 });
    }
    const relics = [...RELIC_CATALOG];
    const relic = rng.pick(relics);
    return { cards, relic: { ...relic, price: rng.int(100) + 75 } };
}

export function pickRelicChoices(rng, count) {
    const shuffled = [...RELIC_CATALOG];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
}

const CARD_CATALOG = [
    { id: 'lantern-swing', name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'common', damage: 6 },
    { id: 'wax-guard', name: 'Wax Guard', cost: 1, type: 'skill', rarity: 'common', block: 5 },
    { id: 'oil-flare', name: 'Oil Flare', cost: 1, type: 'attack', rarity: 'common', damage: 7, weak: 1 },
    { id: 'snuff', name: 'Snuff', cost: 0, type: 'skill', rarity: 'common', draw: 2 },
    { id: 'wick-whip', name: 'Wick Whip', cost: 2, type: 'attack', rarity: 'uncommon', damage: 10, vulnerable: 1 },
    { id: 'ember-brand', name: 'Ember Brand', cost: 1, type: 'skill', rarity: 'uncommon', energyGain: 1 },
    { id: 'candle-wall', name: 'Candle Wall', cost: 2, type: 'skill', rarity: 'uncommon', block: 12 },
    { id: 'dimming-hex', name: 'Dimming Hex', cost: 1, type: 'skill', rarity: 'common', vulnerable: 1 },
    { id: 'relight', name: 'Relight', cost: 1, type: 'skill', rarity: 'common', heal: 6 },
    { id: 'moth-swarm', name: 'Moth Swarm', cost: 1, type: 'attack', rarity: 'uncommon', damage: 5, poison: 2 },
    { id: 'glass-polish', name: 'Glass Polish', cost: 1, type: 'skill', rarity: 'uncommon', debuffRemoval: true },
    { id: 'tower-climb', name: 'Tower Climb', cost: 1, type: 'skill', rarity: 'uncommon', energyGain: 1, draw: 1 },
    { id: 'lamp-oil-bomb', name: 'Lamp Oil Bomb', cost: 2, type: 'attack', rarity: 'rare', damage: 12, block: 8 },
    { id: 'soot-cloud', name: 'Soot Cloud', cost: 1, type: 'skill', rarity: 'common', weak: 2, block: 5 },
    { id: 'beacon-call', name: 'Beacon Call', cost: 1, type: 'skill', rarity: 'uncommon', draw: 3 },
    { id: 'eternal-flame', name: 'Eternal Flame', cost: 3, type: 'power', rarity: 'rare', damage: 3 },
    { id: 'wax-skin', name: 'Wax Skin', cost: 3, type: 'power', rarity: 'rare', block: 3 },
    { id: 'shadow-mote', name: 'Shadow Mote', cost: 1, type: 'attack', rarity: 'common', poison: 3 },
    { id: 'lamp-posture', name: 'Lamp Posture', cost: 2, type: 'skill', rarity: 'rare', damage: 8, block: 10 },
];