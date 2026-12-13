export function createRng(seed) {
    let t = seed;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
}

const baseSeed = seed => {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    t = ((t ^ t >>> 14) >>> 0);
    return t;
};

export function rngFromSeed(seed) {
    let state = baseSeed(seed);
    return {
        int: (maxExclusive) => {
            state = Math.imul(state, 1);
            state ^= state >>> 15;
            state = Math.imul(state, 0x6D2B79F5);
            state ^= state >>> 15;
            return ((state >>> 0) % maxExclusive);
        },
        pick: (arr) => arr[rngFromSeed(state).int(arr.length)],
        weighted: (items, weightKey) => {
            const total = items.reduce((s, i) => s + i[weightKey], 0);
            const r = rngFromSeed(state);
            let roll = r.int(total);
            for (const item of items) {
                roll -= item[weightKey];
                if (roll <= 0) return item;
            }
            return items[0];
        },
    };
}