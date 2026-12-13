export function createScreenManager() {
    let currentScreen = 'title';
    let screenData = {};
    const screens = {
        title: null,
        map: null,
        combat: null,
        reward: null,
        rest: null,
        shop: null,
        treasure: null,
        gameover: null,
    };
    const run = null;
    return {
        setScreen: (name, data) => {
            currentScreen = name;
            screenData = data || {};
        },
        update: (dtMs, events) => {
            const screenModule = screens[currentScreen];
            if (screenModule && screenModule.update) {
                screenModule.update(dtMs, events, screenData);
            }
        },
        paint: (ctx, timeMs) => {
            const screenModule = screens[currentScreen];
            if (screenModule && screenModule.paint) {
                screenModule.paint(ctx, screenData, timeMs);
            }
        },
        getScreen: () => currentScreen,
        getData: () => screenData,
    };
}