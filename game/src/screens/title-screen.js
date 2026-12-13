export function paintTitle(ctx, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2a65a';
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMBERDECK', w / 2, h / 2 - 30);
    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#e8e4d8';
    ctx.fillText('a lantern-lit card crawl', w / 2, h / 2 + 30);
    ctx.font = '18px sans-serif';
    ctx.fillText('Press Enter to begin', w / 2, h / 2 + 70);
    const glow = 0.5 + 0.5 * Math.sin(timeMs / 500);
    ctx.fillStyle = `rgba(242, 166, 90, ${glow * 0.5})`;
    ctx.beginPath();
    ctx.arc(w / 2, h / 4, 12, 0, Math.PI * 2);
    ctx.fill();
}