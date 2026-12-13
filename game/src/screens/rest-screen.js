export function paintRest(ctx, options, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d2440';
    ctx.fillRect(w / 2 - 200, h / 2 - 100, 400, 200);
    ctx.strokeStyle = '#232e4d';
    ctx.strokeRect(w / 2 - 200, h / 2 - 100, 400, 200);
    ctx.fillStyle = '#e8e4d8';
    ctx.textAlign = 'center';
    ctx.font = '20px sans-serif';
    ctx.fillText('Rest Site', w / 2, h / 2 - 50);
    ctx.font = '16px sans-serif';
    ctx.fillText('[R] Rest - Heal 24 HP', w / 2, h / 2 - 15);
    ctx.fillText('[S] Smith - Upgrade Card', w / 2, h / 2 + 15);
    ctx.fillText('[C] Continue', w / 2, h / 2 + 50);
}

export function paintRestChoice(ctx, options, timeMs, selected) {
    paintRest(ctx, options, timeMs);
    if (options.deck) {
        const deckW = 350;
        const deckH = 30;
        for (let i = 0; i < options.deck.length; i++) {
            const card = options.deck[i];
            const x = 50 + i * 60;
            const y = 300;
            ctx.fillStyle = '#1d2440';
            ctx.fillRect(x, y, 55, 30);
            ctx.strokeStyle = '#35d0c0';
            ctx.strokeRect(x, y, 55, 30);
            ctx.fillStyle = '#e8e4d8';
            ctx.font = '10px sans-serif';
            ctx.fillText(card.name, x + 5, y + 18);
        }
    }
}