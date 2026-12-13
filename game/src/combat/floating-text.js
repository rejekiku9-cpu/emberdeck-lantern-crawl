export function spawnFloatingText(list, x, y, text, color) {
    list.push({
        x,
        y,
        text,
        color,
        life: 1000,
        velY: -0.8,
    });
}

export function updateFloatingTexts(list, dtMs) {
    for (let i = list.length - 1; i >= 0; i--) {
        const t = list[i];
        t.y += t.velY;
        t.life -= dtMs;
        if (t.life <= 0) {
            list.splice(i, 1);
        }
    }
}