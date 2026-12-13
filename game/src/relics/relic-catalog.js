export const RELIC_CATALOG = [
    {
        id: 'brass-wick',
        name: 'Brass Wick',
        description: 'First card each turn costs 0',
        apply: (run) => {
            run.firstCardFree = true;
        },
    },
    {
        id: 'tallow-charm',
        name: 'Tallow Charm',
        description: '+6 Max HP',
        apply: (run) => {
            run.maxHp += 6;
            run.hp += 6;
        },
    },
    {
        id: 'moth-sigil',
        name: 'Moth Sigil',
        description: 'Poison deals +1 damage',
        apply: (run) => {
            run.poisonBonus = 1;
        },
    },
    {
        id: 'glass-bell',
        name: 'Glass Bell',
        description: 'Draw 6 cards first turn',
        apply: (run) => {
            run.firstTurnDraw = 6;
        },
    },
    {
        id: 'ashen-ring',
        name: 'Ashen Ring',
        description: 'Heal 3 HP after combat',
        apply: (run) => {
            run.postCombatHeal = 3;
        },
    },
    {
        id: 'candle-stub',
        name: 'Candle Stub',
        description: 'Start combat with 4 Block',
        apply: (run) => {
            run.startingBlock = 4;
        },
    },
    {
        id: 'lamplighter-lens',
        name: 'Lamplighter Lens',
        description: 'Vulnerable lasts +1 turn',
        apply: (run) => {
            run.vulnerableExt = 1;
        },
    },
    {
        id: 'wax-seal',
        name: 'Wax Seal',
        description: 'First card each turn costs 0',
        apply: (run) => {
            run.firstCardFree = true;
        },
    },
];

export function pickRelicChoices(rng, count) {
    const shuffled = [...RELIC_CATALOG];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
}