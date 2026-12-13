export function computeAttackDamage(base, strength, vulnerable, weak) {
    let damage = base + strength;
    if (vulnerable) damage = Math.floor(damage * 1.5);
    if (weak) damage = Math.floor(damage * 0.75);
    return damage;
}

export function applyBlock(remaining, block) {
    // Guard against undefined block/remaining (fresh enemies have no block yet) so HP never becomes NaN.
    remaining = Number.isFinite(remaining) ? remaining : 0;
    block = Number.isFinite(block) ? block : 0;
    if (block >= remaining) {
        return { remaining: 0, absorbed: remaining };
    }
    return { remaining: remaining - block, absorbed: block };
}

export const POISON_TICK = true;

export function tickPoison(state) {
    if (state.poisonedEnemies) {
        for (const enemy of state.poisonedEnemies) {
            if (enemy.poison > 0 && enemy.hp > 0) {
                const damage = enemy.poison;
                const result = applyBlock(damage, 0);
                enemy.hp = Math.max(0, enemy.hp - result.remaining);
            }
            enemy.poison = Math.max(0, enemy.poison - 1);
        }
    }
}