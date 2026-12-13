export function paintGameover(ctx, summary, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = summary.result === 'victory' ? '#35d0c0' : '#e06060';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(summary.result === 'victory' ? 'VICTORY' : 'DEFEAT', w / 2, h / 2 - 60);
    ctx.fillStyle = '#e8e4d8';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Floors Cleared: ${summary.floorsCleared}`, w / 2, h / 2);
    ctx.fillText(`Turns in Combats: ${summary.turnsInCombats}`, w / 2, h / 2 + 30);
    ctx.font = '13px sans-serif';
    ctx.fillText('Deck:', w / 2 - 100, h / 2 + 80);
    if (summary.deckList) {
        const deckY = h / 2 + 110;
        ctx.textAlign = 'left';
        let x = w / 2 - 100;
        let y = deckY;
        for (const card of summary.deckList) {
            ctx.fillText(`${card.count || 1}x ${(card.id || '').replace(/-/g, ' ')}`, x, y);
            x += 140;
            if (x > w / 2 + 120) {
                x = w / 2 - 100;
                y += 22;
            }
        }
        ctx.textAlign = 'center';
    }
    ctx.font = '14px sans-serif';
    ctx.fillText('Press R to Restart', w / 2, h / 2 + 235);
}