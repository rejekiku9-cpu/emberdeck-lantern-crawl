import { shuffleInPlace } from '../cards/deck.js';
import { CARD_CATALOG } from '../cards/card-catalog.js';
import { computeAttackDamage, applyBlock } from './damage-math.js';
import { chooseMove, buildIntent } from './enemy-behaviour.js';
import { spawnBurst } from './floating-bursts.js';

/** Shared enemy slot layout so intents are drawn exactly above each enemy. */
export function enemySlotX(i, count) {
    return 640 + (i - (count - 1) / 2) * 260;
}

export function createCombat(deckState, enemies, relics, rng, runHp, runMaxHp, runGold) {
    const state = {
        player: {
            hp: runHp || 72,
            maxHp: runMaxHp || 72,
            energy: 0,
            block: 0,
            strength: 0,
            vulnerable: 0,
            weak: 0,
        },
        enemies: enemies.map(e => ({ ...e, block: 0, weak: 0, vulnerable: 0, strength: 0, poison: 0 })),
        deck: deckState,
        relics: relics || [],
        rng: rng,
        hand: [],
        discardPile: [],
        drawPile: [],
        gold: runGold || 0,
        floatingTexts: [],
        bursts: [],
        turnIndex: 0,
        firstCardFree: false,
        intentResults: [],
    };
    const cards = deckState.map(c => {
        const cardDef = CARD_CATALOG.find(c2 => c2.id === c.id);
        return { ...cardDef, count: c.count, upgrades: c.upgrades };
    });
    state.drawPile = cards;
    state.discardPile = [];
    state.hand = [];
    const startingBlock = state.relics.some(r => r.id === 'candle-stub') ? 4 : 0;
    state.player.block = startingBlock;
    // Telegraph each enemy's next move so the player can plan (shown as intent icons).
    for (let i = 0; i < state.enemies.length; i++) {
        const enemy = state.enemies[i];
        const move = chooseMove(enemy, 0, state.rng);
        enemy.pendingIntent = buildIntent(enemy, move);
    }
    return state;
}

export function startPlayerTurn(state, run) {
    state.player.energy = 3;
    state.turnIndex++;
    if (run) run.turnsInCombats++;
    // Poison on enemies ticks at the start of the player's turn, then fades.
    for (let i = 0; i < state.enemies.length; i++) {
        const enemy = state.enemies[i];
        if (enemy.hp <= 0 || !enemy.poison) continue;
        enemy.hp = Math.max(0, enemy.hp - enemy.poison);
        state.floatingTexts.push({ x: enemySlotX(i, state.enemies.length), y: 160, text: `-${enemy.poison} poison`, color: '#7ee081', life: 800, velY: -0.8 });
        enemy.poison = Math.max(0, enemy.poison - 1);
    }
    state.firstCardFree = state.relics.some(r => r.id === 'brass-wick' || r.id === 'wax-seal');
    while (state.hand.length < 5 && (state.drawPile.length > 0 || state.discardPile.length > 0)) {
        if (state.drawPile.length === 0 && state.discardPile.length > 0) {
            shuffleInPlace(state.discardPile, state.rng);
            state.drawPile.push(...state.discardPile);
            state.discardPile = [];
        }
        if (state.drawPile.length > 0) {
            state.hand.push(state.drawPile.pop());
        }
    }
}

export function playCard(state, handIndex) {
    const hand = state.hand;
    if (handIndex < 0 || handIndex >= hand.length) return { valid: false, error: 'invalid index' };
    const cardObj = hand[handIndex];
    const card = CARD_CATALOG.find(c => c.id === cardObj.id);
    if (!card) return { valid: false, error: 'card not found' };
    if (state.player.energy < card.cost && !state.firstCardFree) {
        return { valid: false, error: 'not enough energy' };
    }
    if (state.firstCardFree && card.cost > 0) {
        state.firstCardFree = false;
    }
    if (card.type === 'attack' || card.type === 'skill') {
        state.player.energy -= card.cost;
    }
    if (card.type === 'attack') {
        let damage = card.damage || 0;
        damage = computeAttackDamage(damage, state.player.strength, state.player.vulnerable > 0, state.player.weak > 0);
        for (let ei = 0; ei < state.enemies.length; ei++) {
            const enemy = state.enemies[ei];
            if (enemy.hp > 0) {
                const result = applyBlock(damage, enemy.block);
                enemy.hp = Math.max(0, enemy.hp - result.remaining);
                enemy.block = 0;
                const hitX = enemySlotX(ei, state.enemies.length);
                if (result.remaining > 0) {
                    state.floatingTexts.push({ x: hitX, y: 160, text: result.remaining.toString(), color: '#e08060', life: 800, velY: -0.8 });
                    spawnBurst(state.bursts, hitX, 190, '#e08060');
                }
            }
        }
    } else if (card.type === 'skill') {
        if (card.block) {
            state.player.block += card.block;
        }
        if (card.heal) {
            state.player.hp = Math.min(state.player.maxHp, state.player.hp + card.heal);
        }
        if (card.energyGain) {
            state.player.energy += card.energyGain;
        }
        if (card.poison > 0) {
            for (const enemy of state.enemies) {
                if (enemy.hp > 0) {
                    enemy.poison = (enemy.poison || 0) + card.poison;
                }
            }
        }
        if (card.weak) {
            for (const enemy of state.enemies) {
                if (enemy.hp > 0) {
                    enemy.weak = (enemy.weak || 0) + card.weak;
                }
            }
        }
        if (card.vulnerable) {
            for (const enemy of state.enemies) {
                if (enemy.hp > 0) {
                    enemy.vulnerable = (enemy.vulnerable || 0) + card.vulnerable;
                }
            }
        }
        if (card.strength > 0) {
            state.player.strength += card.strength;
        }
        if (card.debuffRemoval) {
            for (const enemy of state.enemies) {
                enemy.poison = 0;
                enemy.weak = 0;
                enemy.vulnerable = 0;
            }
        }
        if (card.draw) {
            for (let i = 0; i < card.draw; i++) {
                if (state.drawPile.length === 0 && state.discardPile.length > 0) {
                    shuffleInPlace(state.discardPile, state.rng);
                    state.drawPile.push(...state.discardPile);
                    state.discardPile = [];
                }
                if (state.drawPile.length > 0) {
                    state.hand.push(state.drawPile.pop());
                }
            }
        }
    }
    hand.splice(handIndex, 1);
    state.discardPile.push(cardObj);
    if (state.player.energy === 0) {
        return { valid: true, needsTurnEnd: true };
    }
    return { valid: true };
}

export function endPlayerTurn(state) {
    for (const card of state.hand) {
        state.discardPile.push(card);
    }
    state.hand = [];
    state.player.block = 0;
    state.player.weak = Math.max(0, state.player.weak - 1);
    state.player.vulnerable = Math.max(0, state.player.vulnerable - 1);
    for (const enemy of state.enemies) {
        enemy.weak = Math.max(0, enemy.weak - 1);
        enemy.vulnerable = Math.max(0, enemy.vulnerable - 1);
    }
    applyEnemyIntents(state);
}

export function applyEnemyIntents(state) {
    for (const enemy of state.enemies) {
        if (enemy.hp <= 0) continue;
        enemy.block = 0;
        const move = enemy.pendingIntent ? { ...enemy.pendingIntent } : chooseMove(enemy, state.turnIndex, state.rng);
        enemy.lastMove = move;
        if (move.intent === 'attack' || move.intent === 'attackDebuff') {
            let damage = move.damage || 0;
            damage = computeAttackDamage(damage, enemy.strength || 0, state.player.vulnerable > 0, state.player.weak > 0);
            const result = applyBlock(damage, state.player.block);
            state.player.block = Math.max(0, state.player.block - damage + result.remaining);
            state.player.hp = Math.max(0, state.player.hp - result.remaining);
            if (move.weak) state.player.weak = (state.player.weak || 0) + move.weak;
            if (move.vulnerable) state.player.vulnerable = (state.player.vulnerable || 0) + move.vulnerable;
        } else if (move.intent === 'defend') {
            enemy.block = (enemy.block || 0) + (move.block || 0);
        } else if (move.intent === 'buff') {
            enemy.strength = (enemy.strength || 0) + (move.strength || 0);
        } else if (move.intent === 'debuff') {
            state.player.weak = (state.player.weak || 0) + (move.weak || 0);
            state.player.vulnerable = (state.player.vulnerable || 0) + (move.vulnerable || 0);
        }
        // Poison on the player ticks at the start of the player's next turn via poisonTick.
        const next = chooseMove(enemy, state.turnIndex + 1, state.rng);
        enemy.pendingIntent = buildIntent(enemy, next);
    }
    state.intentResults = state.enemies.map((enemy, i) => ({ ...(enemy.pendingIntent || {}), enemy, x: enemySlotX(i, state.enemies.length), y: 200 }));
    state.turnIndex++;
    if (state.player.hp <= 0) {
        return 'lost';
    }
    if (state.enemies.every(e => e.hp <= 0)) {
        return 'won';
    }
    startPlayerTurn(state);
    return 'ongoing';
}

export function checkCombatEnd(state) {
    if (state.player.hp <= 0) return 'lost';
    if (state.enemies.every(e => e.hp <= 0)) return 'won';
    return 'ongoing';
}