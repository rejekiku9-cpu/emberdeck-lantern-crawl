export function paintShop(ctx, shop, gold, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    paintHeader(ctx, w);
    ctx.fillStyle = '#1d2440';
    ctx.fillRect(10, 10, 300, 180);
    ctx.strokeStyle = '#232e4d';
    ctx.strokeRect(10, 10, 300, 180);
    ctx.fillStyle = '#e8e4d8';
    ctx.textAlign = 'left';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Gold: ${gold}`, 20, 30);
    if (shop && shop.cards) {
        const cardH = 40;
        for (let i = 0; i < shop.cards.length && i < 5; i++) {
            const card = shop.cards[i];
            const cardW = 140;
            const cardX = 20 + i * (cardW + 10);
            const cardY = 220;
            ctx.fillStyle = '#1d2440';
            ctx.fillRect(cardX, cardY, cardW, cardH);
            ctx.strokeStyle = '#232e4d';
            ctx.strokeRect(cardX, cardY, cardW, cardH);
            ctx.fillStyle = '#e8e4d8';
            ctx.font = '12px sans-serif';
            ctx.fillText(card.name, cardX + 5, cardY + 15);
            ctx.fillText(`$${card.price || 25}`, cardX + 5, cardY + 30);
        }
    }

}

function paintHeader(ctx, w) {
    ctx.fillStyle = '#232e4d';
    ctx.fillRect(0, 0, w, 40);
}