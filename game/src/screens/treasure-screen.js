export function paintTreasure(ctx, treasure, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d2440';
    ctx.fillRect(w / 2 - 100, h / 2 - 100, 200, 200);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(w / 2 - 100, h / 2 - 100, 200, 200);
    ctx.fillStyle = '#35d0c0';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 40, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e4d8';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Treasure', w / 2, h / 2 + 150);
    if (treasure) {
        ctx.font = '14px sans-serif';
        ctx.fillText(treasure.type === 'relic' ? treasure.name : `Gold: ${treasure.gold || 50}`, w / 2, h / 2 + 180);
    }
}