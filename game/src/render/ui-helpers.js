export function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

export function glowPanel(ctx, x, y, w, h, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.restore();
}

export function textFit(ctx, text, x, y, maxW, font, align) {
    ctx.font = font;
    ctx.textAlign = align || 'center';
    const metrics = ctx.measureText(text);
    if (metrics.width > maxW) {
        const scale = maxW / metrics.width;
        ctx.font = `${parseInt(font) * scale}px ${font.split(' ')[1] || 'sans-serif'}`;
    }
    ctx.fillText(text, x, y);
}

export function paintIntentIcon(ctx, intent, x, y, size) {
    const s = size || 24;
    ctx.fillStyle = getIntentColor(intent.intent);
    ctx.strokeStyle = '#e8e4d8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (intent.intent === 'attack') {
        ctx.moveTo(x, y);
        ctx.lineTo(x + s, y);
        ctx.lineTo(x + s / 2, y + s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    } else if (intent.intent === 'defend') {
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s, s / 2, Math.PI, 0);
        ctx.arc(x + s / 2, y, s / 2, 0, Math.PI);
        ctx.fill();
        ctx.stroke();
    } else if (intent.intent === 'buff') {
        ctx.beginPath();
        ctx.moveTo(x + s / 2, y);
        ctx.lineTo(x, y + s / 2);
        ctx.lineTo(x + s / 2, y + s);
        ctx.lineTo(x + s, y + s / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    } else if (intent.intent === 'debuff') {
        ctx.beginPath();
        ctx.moveTo(x, y + s / 2);
        ctx.lineTo(x + s / 2, y);
        ctx.lineTo(x + s, y + s / 2);
        ctx.lineTo(x + s / 2, y + s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    } else {
        ctx.fillStyle = '#888888';
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8e4d8';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', x + s / 2, y + s / 2 + 4);
    }
}

function getIntentColor(type) {
    switch (type) {
        case 'attack': return '#e08060';
        case 'defend': return '#35d0c0';
        case 'buff': return '#c39be0';
        case 'debuff': return '#7ee081';
        default: return '#888888';
    }
}

export function paintHpBar(ctx, x, y, current, max) {
    const w = 100;
    const h = 8;
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e06060';
    const sw = (current / max) * w;
    ctx.fillRect(x, y, sw, h);
    ctx.strokeStyle = '#e8e4d8';
    ctx.strokeRect(x, y, w, h);
}

export function paintEnergyOrb(ctx, x, y) {
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 300);
    ctx.fillStyle = '#f2a65a';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 209, 102, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
}

export function paintBlockBadge(ctx, x, y, block) {
    ctx.fillStyle = '#35d0c0';
    ctx.fillRect(x, y, 30, 16);
    ctx.strokeStyle = '#e8e4d8';
    ctx.strokeRect(x, y, 30, 16);
    ctx.fillStyle = '#e8e4d8';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(block, x + 15, y + 11);
}