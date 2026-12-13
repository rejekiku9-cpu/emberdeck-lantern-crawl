export function createInputRouter(canvas) {
    let mouseX = 0;
    let mouseY = 0;
    const keys = new Set();
    const clicks = [];
    const hover = { x: 0, y: 0 };
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
        mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
        hover.x = mouseX;
        hover.y = mouseY;
    });
    canvas.addEventListener('mousedown', (e) => {
        clicks.push({ x: mouseX, y: mouseY, button: e.button });
    });
    window.addEventListener('keydown', (e) => {
        keys.add(e.key.toLowerCase());
    });
    window.addEventListener('keyup', (e) => {
        keys.delete(e.key.toLowerCase());
    });
    return {
        mouseX: () => mouseX,
        mouseY: () => mouseY,
        pollEvents: () => ({
            keys: [...keys],
            clicks: [...clicks],
            hover: { ...hover },
        }),
        clear: () => {
            keys.clear();
            clicks.length = 0;
        },
    };
}