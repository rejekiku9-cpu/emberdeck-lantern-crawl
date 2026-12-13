import { createCombat, startPlayerTurn } from '../combat/combat-state.js';
import { scaleEnemy } from '../combat/enemy-behaviour.js';
import { buildCombatRewards, buildTreasureLoot, buildShopStock } from '../rewards/reward-flow.js';
import { ENEMY_CATALOG } from '../combat/enemy-catalog.js';
import { BALANCE } from '../config/balance.js';

export function bindFlow(screenManager, run) {
    let currentRun = run;
    return {
        onCombatWon: () => {
            currentRun.floor = currentRun.floor || 0;
            if (currentRun.floor >= 8) {
                currentRun.gameoverResult = 'victory';
                currentRun.gameoverFloors = currentRun.floor;
                screenManager.setScreen('gameover');
            } else {
                const reward = buildCombatRewards(currentRun.floor, currentRun.rng);
                currentRun.reward = reward;
                screenManager.setScreen('reward');
            }
        },
        onCombatLost: () => {
            currentRun.hp = 0;
            currentRun.gameoverResult = 'defeat';
            currentRun.gameoverFloors = currentRun.floor;
            screenManager.setScreen('gameover');
        },
        onRewardTaken: (card) => {
            currentRun.reward = null;
            screenManager.setScreen('map');
        },
        onNodeEntered: (node) => {
            if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') {
                const enemies = buildEnemies(node, currentRun.floor, currentRun.rng);
                currentRun.combat = createCombat(currentRun.deck, enemies, currentRun.relics, currentRun.rng, currentRun.hp, currentRun.maxHp, currentRun.gold);
                startPlayerTurn(currentRun.combat, currentRun);
                screenManager.setScreen('combat');
            } else if (node.kind === 'rest') {
                screenManager.setScreen('rest');
            } else if (node.kind === 'shop') {
                currentRun.shop = buildShopStock(currentRun.rng);
                screenManager.setScreen('shop');
            } else if (node.kind === 'treasure') {
                currentRun.treasure = buildTreasureLoot(currentRun.rng);
                screenManager.setScreen('treasure');
            }
        },
        onRestTaken: () => {
            currentRun.hp = Math.min(currentRun.maxHp, currentRun.hp + BALANCE.REST_HEAL);
            screenManager.setScreen('map');
        },
        onTreasureTaken: () => {
            currentRun.treasure = null;
            screenManager.setScreen('map');
        },
        onShopPurchase: () => {
            screenManager.setScreen('map');
        },
        getRun: () => currentRun,
    };
}

function buildEnemies(node, floor, rng) {
    const isBoss = node.kind === 'boss';
    const isElite = node.kind === 'elite';
    const isEarlyFloor = floor <= 2;
    const enemies = [];
    if (isBoss) {
        const boss = { id: 'snuffed-chandelier', name: 'The Snuffed Chandelier', maxHp: 120, sprite: 'boss', moves: [
            { intent: 'attack', damage: 18, weight: 50 },
            { intent: 'attackDebuff', damage: 10, weak: 2, weight: 25 },
            { intent: 'defend', block: 16, weight: 15 },
            { intent: 'buff', strength: 3, weight: 10 },
        ]};
        enemies.push(scaleEnemy(boss, floor));
    } else if (isElite) {
        const eliteTypes = [
            { id: 'twin-snuffers', name: 'Twin Snuffers', maxHp: 70, sprite: 'husk', moves: [
                { intent: 'attack', damage: 15, weight: 40 },
                { intent: 'attack', damage: 12, weight: 40 },
                { intent: 'attackDebuff', damage: 10, weak: 1, weight: 20 },
            ]},
            { id: 'smoldering-warden', name: 'Smoldering Warden', maxHp: 65, sprite: 'sentinel', moves: [
                { intent: 'attack', damage: 16, weight: 40 },
                { intent: 'attack', damage: 14, weight: 40 },
                { intent: 'defend', block: 14, weight: 20 },
            ]},
        ];
        const elite = rng.pick(eliteTypes);
        enemies.push(scaleEnemy(elite, floor));
    } else {
        if (isEarlyFloor) {
            const pool = ENEMY_CATALOG.filter(e => e.id !== 'snuffed-chandelier' && e.id !== 'twin-snuffers' && e.id !== 'smoldering-warden');
            const enemy = rng.pick(pool);
            enemies.push(scaleEnemy(enemy, floor));
        } else {
            const count = 2;
            const pool = ENEMY_CATALOG.filter(e => e.id !== 'snuffed-chandelier' && e.id !== 'twin-snuffers' && e.id !== 'smoldering-warden');
            for (let i = 0; i < count; i++) {
                const enemy = rng.pick(pool);
                enemies.push(scaleEnemy(enemy, floor));
            }
        }
    }
    for (const enemy of enemies) {
        enemy.hp = enemy.maxHp;
    }
    return enemies;
}