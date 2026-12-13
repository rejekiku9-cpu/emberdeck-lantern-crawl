export function generateMap(rng) {
    const floors = [];
    const nodes = [];
    for (let f = 1; f <= 8; f++) {
        const kind = getFloorKind(f, rng);
        const count = getNodeCount(f);
        for (let i = 0; i < count; i++) {
            nodes.push({
                id: `f${f}n${i}`,
                floor: f,
                kind,
                x: 0,
                y: 0,
                next: [],
            });
        }
    }
    let nodeId = 0;
    for (let f = 0; f <= 8; f++) {
        floors.push({ floor: f, nodeIds: [] });
    }
    floors[0].nodeIds.push('f0n0');
    for (let f = 1; f <= 8; f++) {
        const floorNodes = nodes.filter(n => n.floor === f);
        const prevFloorNodes = nodes.filter(n => n.floor === f - 1);
        for (const node of floorNodes) {
            const connectCount = Math.min(2, prevFloorNodes.length);
            const shuffledPrev = [...prevFloorNodes].sort(() => rng.int(2) - 1);
            for (let i = 0; i < connectCount; i++) {
                node.next.push(shuffledPrev[i].id);
            }
            floors[f].nodeIds.push(node.id);
        }
    }
    return { nodes, floors };
}

function getFloorKind(floor, rng) {
    if (floor === 8) return 'boss';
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

function getNodeCount(floor) {
    if (floor === 0) return 1;
    if (floor === 8) return 1;
    return floor < 8 ? 2 + (floor % 3) : 1;
}