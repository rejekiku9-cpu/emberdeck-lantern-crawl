export const ENEMY_CATALOG = [
    {
        id: 'wick-moth',
        name: 'Wick Moth',
        maxHp: 30,
        sprite: 'shade',
        moves: [
            { intent: 'attack', damage: 8, weight: 60 },
            { intent: 'defend', block: 5, weight: 40 },
        ],
    },
    {
        id: 'ashling',
        name: 'Ashling',
        maxHp: 35,
        sprite: 'husk',
        moves: [
            { intent: 'attack', damage: 10, weight: 70 },
            { intent: 'attackDebuff', damage: 6, weak: 1, weight: 30 },
        ],
    },
    {
        id: 'tallow-knight',
        name: 'Tallow Knight',
        maxHp: 45,
        sprite: 'husk',
        moves: [
            { intent: 'attack', damage: 12, weight: 50 },
            { intent: 'defend', block: 8, weight: 30 },
            { intent: 'attackDebuff', damage: 8, weak: 1, weight: 20 },
        ],
    },
    {
        id: 'gloom-husk',
        name: 'Gloom Husk',
        maxHp: 40,
        sprite: 'husk',
        moves: [
            { intent: 'attack', damage: 9, weight: 50 },
            { intent: 'buff', strength: 1, weight: 30 },
            { intent: 'attack', damage: 7, weight: 20 },
        ],
    },
    {
        id: 'smoke-wisp',
        name: 'Smoke Wisp',
        maxHp: 20,
        sprite: 'wisp',
        moves: [
            { intent: 'attack', damage: 6, weight: 60 },
            { intent: 'debuff', poison: 2, weight: 40 },
        ],
    },
    {
        id: 'candelabra-sentinel',
        name: 'Candelabra Sentinel',
        maxHp: 55,
        sprite: 'sentinel',
        moves: [
            { intent: 'attack', damage: 14, weight: 50 },
            { intent: 'defend', block: 10, weight: 30 },
            { intent: 'attackDebuff', damage: 10, weak: 1, weight: 20 },
        ],
    },
    {
        id: 'wax-golem',
        name: 'Wax Golem',
        maxHp: 60,
        sprite: 'boss',
        moves: [
            { intent: 'attack', damage: 18, weight: 50 },
            { intent: 'defend', block: 12, weight: 30 },
            { intent: 'buff', strength: 1, weight: 20 },
        ],
    },
    {
        id: 'twin-snuffers',
        name: 'Twin Snuffers',
        maxHp: 70,
        sprite: 'husk',
        moves: [
            { intent: 'attack', damage: 15, weight: 40 },
            { intent: 'attack', damage: 12, weight: 40 },
            { intent: 'attackDebuff', damage: 10, weak: 1, weight: 20 },
        ],
    },
    {
        id: 'smoldering-warden',
        name: 'Smoldering Warden',
        maxHp: 65,
        sprite: 'sentinel',
        moves: [
            { intent: 'attack', damage: 16, weight: 40 },
            { intent: 'attack', damage: 14, weight: 40 },
            { intent: 'defend', block: 14, weight: 20 },
        ],
    },
    {
        id: 'snuffed-chandelier',
        name: 'The Snuffed Chandelier',
        maxHp: 120,
        sprite: 'boss',
        moves: [
            { intent: 'attack', damage: 18, weight: 50 },
            { intent: 'attackDebuff', damage: 10, weak: 2, weight: 25 },
            { intent: 'defend', block: 16, weight: 15 },
            { intent: 'buff', strength: 3, weight: 10 },
        ],
    },
];