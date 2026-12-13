import { paintCard } from '../render/card-painter.js';

export function paintRewards(ctx, reward, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d2440';
    ctx.fillRect(w / 2 - 250, h / 2 - 140, 500, 280);
    ctx.strokeStyle = '#232e4d';
    ctx.strokeRect(w / 2 - 250, h / 2 - 140, 500, 280);
    if (reward && reward.cards) {
        const cardW = 140;
        const cardH = 190;
        for (let i = 0; i < 3; i++) {
            const card = reward.cards[i];
            const x = w / 2 - 250 + i * 180;
            const y = h / 2 - 120;
            paintCard(ctx, card, x, y, cardW, cardH, { raised: false, playable: false, hover: false });
        }
    }
    ctx.fillStyle = '#e8e4d8';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Choose a card', w / 2, h / 2 + 180);
}

function getCardBorderColor(type) {
    switch (type) {
        case 'attack': return '#e08060';
        case 'skill': return '#35d0c0';
        case 'power': return '#c39be0';
        default: return '#e8e4d8';
    }
}

function getRarityColor(rarity) {
    switch (rarity) {
        case 'common': return '#9aa7c0';
        case 'uncommon': return '#35d0c0';
        case 'rare': return '#ffd166';
        default: return '#e8e4d8';
    }
}