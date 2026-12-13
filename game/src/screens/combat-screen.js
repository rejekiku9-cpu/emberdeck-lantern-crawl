import { CARD_CATALOG } from '../cards/card-catalog.js';
import { enemySlotX } from '../combat/combat-state.js';
import { paintCard } from '../render/card-painter.js';
import { paintEnemy } from '../render/enemy-sprites.js';
import { paintIntentIcon, paintHpBar, paintEnergyOrb, paintBlockBadge, roundRect } from '../render/ui-helpers.js';

const HAND_Y = 500;
const CARD_W = 150;
const CARD_H = 210;

/** Layout helper shared with input handling: where hand card i sits. */
export function handSlotX(i, handCount) {
    const spread = Math.min(170, 900 / Math.max(handCount, 1));
    return 640 + (i - (handCount - 1) / 2) * spread - CARD_W / 2;
}

/** End turn button rect, shared with the input router. */
export function endTurnRect(w, h) {
    return { x: w - 170, y: h - 120, w: 130, h: 48 };
}

export function paintCombat(ctx, state, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    paintFloor(ctx, w, h);
    paintHeader(ctx, state, w);

    const alive = state.enemies.filter(e => e.hp > 0);
    let slot = 0;
    for (const enemy of state.enemies) {
        const x = enemySlotX(slot, state.enemies.length);
        slot++;
        if (enemy.hp <= 0) continue;
        paintEnemyWithIntent(ctx, enemy, x, 190, timeMs);
    }

    paintPlayerArea(ctx, state, w, h, timeMs);
    paintHand(ctx, state, w, h, timeMs);
    paintPiles(ctx, state, w, h);
    paintEndTurnButton(ctx, w, h, timeMs);
    paintFloatingTexts(ctx, state);
    paintBursts(ctx, state);
}

function paintFloor(ctx, w, h) {
    ctx.fillStyle = '#141a2c';
    ctx.fillRect(0, 330, w, 210);
    ctx.fillStyle = '#1a2138';
    ctx.beginPath();
    ctx.ellipse(640, 400, 420, 46, 0, 0, Math.PI * 2);
    ctx.fill();
}

function paintHeader(ctx, state, w) {
    ctx.fillStyle = '#101526';
    ctx.fillRect(0, 0, w, 44);
    ctx.fillStyle = '#232e4d';
    ctx.fillRect(0, 44, w, 2);
    ctx.fillStyle = '#e8e4d8';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`HP: ${state.player.hp}/${state.player.maxHp}`, 14, 28);
    ctx.fillText(`Block: ${state.player.block || 0}`, 150, 28);
    ctx.fillText(`Energy: ${state.player.energy}/3`, 260, 28);
    ctx.fillText(`Gold: ${state.gold || 0}`, 380, 28);
    ctx.fillText(`Turn ${state.turnIndex}`, 480, 28);
}

function paintEnemyWithIntent(ctx, enemy, x, y, timeMs) {
    // Intent icon with exact incoming damage, readable before the hit.
    const intent = enemy.pendingIntent;
    if (intent) {
        paintIntentIcon(ctx, intent, x - 14, y - 78, 28);
        if (intent.intent === 'attack' || intent.intent === 'attackDebuff') {
            const shown = (intent.damage || 0) + (enemy.strength || 0);
            ctx.fillStyle = '#ff9d7a';
            ctx.font = 'bold 15px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`${shown}`, x, y - 84);
        }
    }
    paintEnemy(ctx, enemy, x, y, timeMs);
    paintHpBar(ctx, x - 60, y + 42, enemy.hp, enemy.maxHp);
    if (enemy.block > 0) paintBlockBadge(ctx, x + 52, y + 42, enemy.block);
    ctx.fillStyle = '#9aa7c0';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(enemy.name, x, y + 74);
}

function paintPlayerArea(ctx, state, w, h, timeMs) {
    const x = 170;
    const y = 430;
    const bob = Math.sin(timeMs / 400) * 3;
    // Hooded lamplighter: dark teal body with warm lantern orb.
    ctx.fillStyle = '#1f3d3a';
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 40 + bob);
    ctx.quadraticCurveTo(x, y - 60 + bob, x + 30, y + 40 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x, y - 20 + bob, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a65a';
    ctx.beginPath();
    ctx.arc(x, y - 20 + bob, 16, 0, Math.PI * 2);
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
    paintHpBar(ctx, x - 70, y + 56, state.player.hp, state.player.maxHp);
    ctx.fillStyle = '#e8e4d8';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.player.hp}/${state.player.maxHp}`, x, y + 86);
    if (state.player.block > 0) paintBlockBadge(ctx, x + 66, y + 56, state.player.block);
    if (state.player.weak > 0 || state.player.vulnerable > 0) {
        ctx.fillStyle = '#7ee081';
        ctx.font = '12px sans-serif';
        const debuffs = [];
        if (state.player.weak > 0) debuffs.push(`weak ${state.player.weak}`);
        if (state.player.vulnerable > 0) debuffs.push(`vuln ${state.player.vulnerable}`);
        ctx.fillText(debuffs.join(' '), x, y + 104);
    }
    paintEnergyOrb(ctx, 70, 430);
    ctx.fillStyle = '#e8e4d8';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.player.energy}`, 70, 437);
}

function paintHand(ctx, state, w, h, timeMs) {
    const hand = state.hand;
    for (let i = 0; i < hand.length; i++) {
        const cardObj = hand[i];
        const card = CARD_CATALOG.find(c => c.id === cardObj.id);
        if (!card) continue;
        const x = handSlotX(i, hand.length);
        const hovered = state.hoverCardIndex === i;
        const y = hovered ? HAND_Y - 40 : HAND_Y;
        const playable = state.player.energy >= card.cost;
        paintCard(ctx, card, x, y, CARD_W, CARD_H, { raised: hovered, playable, hover: hovered });
        ctx.fillStyle = '#9aa7c0';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${i + 1}`, x + 4, y - 6);
    }
}

function paintPiles(ctx, state, w, h) {
    ctx.fillStyle = '#9aa7c0';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Draw: ${state.drawPile.length}`, 20, h - 20);
    ctx.fillText(`Discard: ${state.discardPile.length}`, 120, h - 20);
    ctx.fillText(`Deck: ${(state.deck || []).length}`, 230, h - 20);
}

function paintEndTurnButton(ctx, w, h, timeMs) {
    const r = endTurnRect(w, h);
    const pulse = Math.sin(timeMs / 350) * 0.15 + 0.5;
    ctx.fillStyle = `rgba(242,166,90,${0.55 + pulse * 0.3})`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#0b0e1a';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('END TURN [E]', r.x + r.w / 2, r.y + 30);
}

function paintFloatingTexts(ctx, state) {
    const texts = state.floatingTexts || [];
    for (const t of texts) {
        ctx.globalAlpha = Math.max(0, Math.min(1, t.life / 900));
        ctx.fillStyle = t.color || '#e8e4d8';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.text, t.x, t.y);
        ctx.globalAlpha = 1;
    }
}

function paintBursts(ctx, state) {
    const bursts = state.bursts || [];
    for (const b of bursts) {
        ctx.globalAlpha = Math.max(0, Math.min(1, b.life / 400));
        ctx.fillStyle = b.color || '#ffd166';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size || 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}
