export function paintEnemy(ctx, enemy, x, y, timeMs) {
    const s = 36;
    const phase = enemy.phase || 1;
    ctx.save();
    ctx.translate(x, y);
    if (enemy.isHitting) {
        ctx.globalAlpha = 0.7;
        ctx.filter = 'hue-rotate(30deg)';
    }
    paintEnemyBody(ctx, enemy, s, timeMs);
    paintEnemyHp(ctx, enemy, s);
    ctx.restore();
}

function paintEnemyBody(ctx, enemy, s, timeMs) {
    const bob = Math.sin(timeMs / 300) * 2;
    const color = getEnemyColor(enemy.sprite);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, bob, s / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath();
    ctx.arc(-s / 6, bob - s / 6, s / 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s / 6, bob - s / 6, s / 6, 0, Math.PI * 2);
    ctx.fill();
}

function getEnemyColor(sprite) {
    switch (sprite) {
        case 'shade': return '#4a5578';
        case 'husk': return '#6a4a3a';
        case 'wisp': return '#8aa0d8';
        case 'sentinel': return '#5a4a3a';
        case 'boss': return '#c05070';
        default: return '#4a5578';
    }
}

function paintEnemyHp(ctx, enemy, s) {
    const barW = s * 1.5;
    const barH = 4;
    const barY = s / 2 + 6;
    ctx.fillStyle = '#333';
    ctx.fillRect(-barW / 2, barY, barW, barH);
    ctx.fillStyle = '#e06060';
    const sw = (enemy.hp / enemy.maxHp) * barW;
    ctx.fillRect(-barW / 2, barY, sw, barH);
}