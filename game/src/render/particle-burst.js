export function spawnBurst(list, x, y, color) {
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const speed = 1 + Math.random() * 2;
        list.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 400,
            color,
            size: 2 + Math.random() * 2,
        });
    }
}

export function updateBursts(list, dtMs) {
    for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= dtMs;
        p.vy += 0.01;
        if (p.life <= 0) {
            list.splice(i, 1);
        }
    }
}