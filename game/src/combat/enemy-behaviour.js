export function chooseMove(enemy, turnIndex, rng) {
    if (enemy.id === 'snuffed-chandelier') {
        return chooseBossMove(enemy, turnIndex, rng);
    }
    const moves = enemy.moves;
    if (enemy.lastMoveIdx !== undefined && enemy.lastMoveIdx === enemy.prevMoveIdx) {
        const filtered = moves.filter((_, i) => i !== enemy.lastMoveIdx);
        const totalWeight = filtered.reduce((s, m) => s + m.weight, 0);
        let roll = rng.int(totalWeight);
        for (const m of filtered) {
            roll -= m.weight;
            if (roll <= 0) {
                enemy.prevMoveIdx = enemy.lastMoveIdx;
                enemy.lastMoveIdx = moves.indexOf(m);
                return m;
            }
        }
    } else {
        enemy.prevMoveIdx = enemy.lastMoveIdx;
    }
    const totalWeight = moves.reduce((s, m) => s + m.weight, 0);
    let roll = rng.int(totalWeight);
    for (const m of moves) {
        roll -= m.weight;
        if (roll <= 0) {
            enemy.lastMoveIdx = moves.indexOf(m);
            return m;
        }
    }
    return moves[0];
}

function chooseBossMove(enemy, turnIndex, rng) {
    if (enemy.hp > enemy.maxHp * 0.75) {
        if (turnIndex < 2) {
            return { intent: 'attack', damage: 15, weight: 100 };
        }
        return { intent: 'attack', damage: 18, weight: 100 };
    } else if (enemy.hp > enemy.maxHp * 0.5) {
        if (turnIndex < 2) {
            return { intent: 'attack', damage: 20, weight: 60 };
        }
        return { intent: 'defend', block: 15, weight: 40 };
    } else {
        if (turnIndex < 2) {
            return { intent: 'attack', damage: 25, weight: 70 };
        }
        return { intent: 'attack', damage: 30, weight: 30 };
    }
}

export function buildIntent(enemy, move) {
    return {
        intent: move.intent,
        damage: move.damage || 0,
        block: move.block || 0,
        poison: move.poison || 0,
        vulnerable: move.vulnerable || 0,
        weak: move.weak || 0,
        strength: move.strength || 0,
    };
}

export function scaleEnemy(enemy, floor) {
    const baseHp = enemy.maxHp;
    const scale = 1 + (floor - 1) * 0.15;
    return {
        ...enemy,
        maxHp: Math.floor(baseHp * scale),
        hp: Math.floor(enemy.hp * scale),
    };
}