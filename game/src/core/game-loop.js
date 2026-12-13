let lastTime = 0;

export function startLoop(tickFn) {
    lastTime = 0;
    function loop(timestamp) {
        const dt = Math.min(timestamp - lastTime, 100);
        lastTime = timestamp;
        tickFn(dt, timestamp);
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
}