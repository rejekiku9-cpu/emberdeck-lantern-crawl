export function paintCard(ctx, card, x, y, w, h, opts) {
    const raiser = opts.raised || false;
    const glow = opts.playable ? 0.3 : 0.1;
    ctx.fillStyle = '#1d2440';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = getCardBorderColor(card.type);
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    if (opts.playable) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);
    }
    ctx.fillStyle = '#e8e4d8';
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(card.name, x + 8, y + 30);
    ctx.fillStyle = opts.playable ? '#f2a65a' : '#888888';
    ctx.beginPath();
    ctx.arc(x + w - 25, y + 25, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e4d8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Cost ' + card.cost, x + 10, y + 60);
    ctx.fillStyle = getRarityColor(card.rarity);
    ctx.beginPath();
    ctx.arc(x + w - 15, y + 55, 6, 0, Math.PI * 2);
    ctx.fill();
    const textLines = getCardText(card);
    ctx.font = '11px sans-serif';
    for (let i = 0; i < textLines.length; i++) {
        ctx.fillText(textLines[i], x + 10, y + 85 + i * 14);
    }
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

function getCardText(card) {
    const lines = [];
    if (card.damage !== undefined) lines.push(`Damage: ${card.damage}`);
    if (card.block !== undefined) lines.push(`Block: ${card.block}`);
    if (card.draw !== undefined) lines.push(`Draw: ${card.draw}`);
    if (card.energyGain !== undefined) lines.push(`Energy: +${card.energyGain}`);
    if (card.poison !== undefined) lines.push(`Poison: ${card.poison}`);
    if (card.vulnerable !== undefined) lines.push(`Vulnerable: ${card.vulnerable}`);
    if (card.weak !== undefined) lines.push(`Weak: ${card.weak}`);
    if (card.heal !== undefined) lines.push(`Heal: ${card.heal}`);
    if (card.strength !== undefined) lines.push(`Strength: ${card.strength}`);
    return lines;
}