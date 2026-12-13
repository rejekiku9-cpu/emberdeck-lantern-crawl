import { rngFromSeed } from './random-source.js';

export function createRun(seed) {
    return {
        seed,
        id: Math.random().toString(36).slice(2, 9),
        rng: createRng(seed),
        hp: 72,
        maxHp: 72,
        gold: 0,
        deck: createStarterDeck(createRng(seed)),
        relics: [],
        map: generateMap(createRng(seed + 1)),
        mapState: null,
        combat: null,
        floor: 0,
        turnsInCombats: 0,
        relicChoices: [],
        reward: null,
        screen: 'title',
    };
}

export function createStarterDeck(rng) {
    const cards = [];
    for (let i = 0; i < 5; i++) {
        cards.push({ id: 'lantern-swing', count: 1, upgrades: 0 });
    }
    for (let i = 0; i < 4; i++) {
        cards.push({ id: 'wax-guard', count: 1, upgrades: 0 });
    }
    cards.push({ id: 'snuff', count: 1, upgrades: 0 });
    return cards;
}

export function createRng(seed) {
    return rngFromSeed(seed >>> 0);
}

export function createRngFromSeed(seed) {
    let state = seed;
    return {
        int: (max) => {
            state = Math.imul(state + 0x6D2B79F5, 1);
            state ^= state >>> 15;
            state = Math.imul(state, 0x6D2B79F5);
            state ^= state >>> 15;
            return ((state >>> 0) % max);
        },
        pick: (arr) => arr[createRngFromSeed(state).int(arr.length)],
        weighted: (items, key) => {
            const total = items.reduce((s, i) => s + i[key], 0);
            let roll = createRngFromSeed(state).int(total);
            for (const item of items) {
                roll -= item[key];
                if (roll <= 0) return item;
            }
            return items[0];
        },
    };
}

export function generateMap(rng) {
    const nodes = [];
    const floors = [];
    for (let f = 0; f <= 8; f++) {
        floors.push({ floor: f, nodeIds: [] });
    }
    floors[0].nodeIds.push('f0n0');
    nodes.push({ id: 'f0n0', floor: 0, kind: 'start', x: 0, y: 0, next: [] });
    
    for (let f = 1; f <= 8; f++) {
        const isBoss = f === 8;
        const count = isBoss ? 1 : 2 + (f % 2);
        for (let i = 0; i < count; i++) {
            const kind = isBoss ? 'boss' : getFloorKind(f, rng);
            const node = {
                id: `f${f}n${i}`,
                floor: f,
                kind,
                x: 0,
                y: 0,
                next: [],
            };
            nodes.push(node);
            floors[f].nodeIds.push(node.id);
        }
    }
    
    for (let f = 0; f <= 7; f++) {
        const floorNodes = nodes.filter(n => n.floor === f);
        const nextFloorNodes = nodes.filter(n => n.floor === f + 1);
        
        for (const node of floorNodes) {
            const targetCount = Math.min(3, Math.max(1, rng.int(3) + 1));
            const shuffled = [...nextFloorNodes].sort(() => rng.int(2) - 1);
            for (let j = 0; j < targetCount && j < shuffled.length; j++) {
                node.next.push(shuffled[j].id);
            }
        }
    }
    
    for (let f = 1; f <= 8; f++) {
        const currentFloorNodes = nodes.filter(n => n.floor === f);
        for (const currentNode of currentFloorNodes) {
            const prevFloorNodes = nodes.filter(n => n.floor === f - 1);
            const hasPredecessor = prevFloorNodes.some(pn => pn.next.includes(currentNode.id));
            if (!hasPredecessor && prevFloorNodes.length > 0) {
                const shuffled = [...prevFloorNodes].sort(() => rng.int(2) - 1);
                shuffled[0].next.push(currentNode.id);
            }
        }
    }
    
    return { nodes, floors };
}

function getFloorKind(floor, rng) {
    const roll = rng.int(100);
    if (floor >= 3) {
        if (roll < 55) return 'combat';
        if (roll < 70) return 'elite';
        if (roll < 75) return 'rest';
        if (roll < 85) return 'treasure';
        return 'shop';
    }
    return 'combat';
}

export function endRunVictory(run) {
    return {
        result: 'victory',
        floorsCleared: run.floor,
        turnsInCombats: run.turnsInCombats,
        deckList: run.deck,
    };
}

export function endRunDefeat(run) {
    return {
        result: 'defeat',
        floorsCleared: run.floor,
        turnsInCombats: run.turnsInCombats,
        deckList: run.deck,
    };
}