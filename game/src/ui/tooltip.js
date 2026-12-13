export function paintTooltip(ctx, x, y, text, color) {
    if (!text) return;
    ctx.fillStyle = '#232e4d';
    ctx.fillRect(x - 5, y - 35, 140, 45);
    ctx.strokeStyle = '#e8e4d8';
    ctx.strokeRect(x - 5, y - 35, 140, 45);
    ctx.fillStyle = color || '#e8e4d8';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(text, x, y - 15);
}

export const TOOLTIP_KEYWORDS = {
    vulnerable: 'Vulnerable: 1.5x damage',
    weak: 'Weak: 0.75x damage',
    poison: 'Poison: Deals damage at turn start',
    block: 'Block: Absorbs incoming damage',
};