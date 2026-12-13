import { PALETTE } from './palette.js';
import { BALANCE } from './config/balance.js';
import { CARD_CATALOG } from './cards/card-catalog.js';
import { createStarterDeck } from './cards/deck.js';
import { paintTitle } from './screens/title-screen.js';
import { createRun, generateMap } from './run/run-state.js';
import { rngFromSeed } from './run/random-source.js';
import { createScreenManager } from './core/screen-manager.js';
import { startLoop } from './core/game-loop.js';
import { createInputRouter } from './input/input-router.js';
import { bindFlow } from './core/screen-flow.js';
import { paintMap, hitTestMapNode } from './screens/map-screen.js';
import { enterNode, availableNodes } from './map/map-state.js';
import { paintCombat } from './screens/combat-screen.js';
import { paintRewards } from './screens/reward-screen.js';
import { paintRest } from './screens/rest-screen.js';
import { paintShop } from './screens/shop-screen.js';
import { paintTreasure } from './screens/treasure-screen.js';
import { paintGameover } from './screens/gameover-screen.js';
import { spawnBurst, updateBursts } from './render/particle-burst.js';
import { updateFloatingTexts } from './combat/floating-text.js';
import { paintCard } from './render/card-painter.js';
import { playCard, hit, heal, uiClick } from './audio/blips.js';
import { createCombat, startPlayerTurn, playCard as combatPlayCard, endPlayerTurn, checkCombatEnd } from './combat/combat-state.js';
import { buildCombatRewards, buildTreasureLoot, buildShopStock, pickRelicChoices } from './rewards/reward-flow.js';
import { RELIC_CATALOG } from './relics/relic-catalog.js';

let canvas, ctx;
let screenManager, inputRouter, run, flow;
let floatingTexts = [];
let bursts = [];

function init() {
    canvas = document.getElementById('emberdeck-canvas');
    ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 1280 * dpr;
    canvas.height = 720 * dpr;
    ctx.scale(dpr, dpr);
    screenManager = createScreenManager();
    inputRouter = createInputRouter(canvas);
    run = createRun(1);
    flow = bindFlow(screenManager, run);
    screenManager.setScreen('title');
    window.addEventListener('keydown', handleKey);
    startLoop(gameLoop);
}

function handleKey(e) {
    if (e.key === 'Enter' && screenManager.getScreen() === 'title') {
        startNewRun();
    }
    if (e.key === 'Enter' && screenManager.getScreen() === 'gameover') {
        startNewRun();
    }
}

function startNewRun() {
    run = createRun(Date.now());
    flow = bindFlow(screenManager, run);
    run.mapState = {
        visited: new Set(['f0n0']),
        currentNodeId: 'f0n0',
        map: generateMap(run.rng),
        rng: run.rng,
    };
    run.screen = 'map';
    screenManager.setScreen('map');
}

let lastDt = 16;


function gameLoop(dt, timeMs) {
    lastDt = dt;
    const events = inputRouter.pollEvents();
    const screen = screenManager.getScreen();
    if (screen === 'map') {
        handleMapInput(events);
    }
    if (screen === 'combat') {
        handleCombatInput(events);
    }
    if (screen === 'reward') {
        handleRewardInput(events);
    }
    if (screen === 'rest') {
        handleRestInput(events);
    }
    if (screen === 'treasure') {
        handleTreasureInput(events);
    }
    if (screen === 'shop') {
        handleShopInput(events);
    }
    inputRouter.clear();
    screenManager.update(dt, events);
    paint(ctx, timeMs);
}

function paint(ctx, timeMs) {
    const screen = screenManager.getScreen();
    const data = screenManager.getData();
    ctx.fillStyle = PALETTE.page;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    switch (screen) {
        case 'title': paintTitle(ctx, timeMs); break;
        case 'map': paintMapScreen(ctx, timeMs); break;
        case 'combat': paintCombatScreen(ctx, timeMs); break;
        case 'reward': paintRewardScreen(ctx, timeMs); break;
        case 'rest': paintRestScreen(ctx, timeMs); break;
        case 'shop': paintShopScreen(ctx, timeMs); break;
        case 'treasure': paintTreasureScreen(ctx, timeMs); break;
        case 'gameover': paintGameoverScreen(ctx, timeMs); break;
    }
}

function paintMapScreen(ctx, timeMs) {
    ctx.fillStyle = PALETTE.page;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    paintMap(ctx, run, timeMs);
}

function paintCombatScreen(ctx, timeMs) {
    if (!run.combat) return;
    paintCombat(ctx, run.combat, timeMs);
    updateFloatingTexts(run.combat.floatingTexts, lastDt);
    updateBursts(run.combat.bursts, lastDt);
}

function paintRewardScreen(ctx, timeMs) {
    if (!run.reward) return;
    ctx.fillStyle = PALETTE.page;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    paintRewards(ctx, run.reward, timeMs);
}

function paintRestScreen(ctx, timeMs) {
    if (!run) return;
    const options = { heal: BALANCE.REST_HEAL };
    paintRest(ctx, options, timeMs);
}

function paintShopScreen(ctx, timeMs) {
    if (!run.shop) return;
    ctx.fillStyle = PALETTE.page;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    paintShop(ctx, run.shop, run.gold, timeMs);
}

function paintTreasureScreen(ctx, timeMs) {
    if (!run.treasure) return;
    ctx.fillStyle = PALETTE.page;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    paintTreasure(ctx, run.treasure, timeMs);
}

function paintGameoverScreen(ctx, timeMs) {
    if (!run) return;
    const result = run.gameoverResult || 'defeat';
    const floorsCleared = run.gameoverFloors || run.floor;
    ctx.fillStyle = PALETTE.page;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    paintGameover(ctx, { result, floorsCleared, turnsInCombats: run.turnsInCombats, deckList: run.deck }, timeMs);
}

window.addEventListener('load', init);

function handleMapInput(events) {
    if (!run || !run.mapState) return;
    for (const click of events.clicks) {
        const node = hitTestMapNode(run, click.x, click.y);
        if (!node) continue;
        const avail = availableNodes(run.mapState);
        const isAvailable = avail.some(n => n.id === node.id);
        if (!isAvailable) continue;
        const enteredNode = enterNode(run.mapState, node.id);
        run.floor = enteredNode.floor;
        flow.onNodeEntered(enteredNode);
    }
}

function handleCombatInput(events) {
    if (!run.combat) return;
    for (const key of events.keys) {
        if (key >= '1' && key <= '9') {
            const index = parseInt(key) - 1;
            combatPlayCard(run.combat, index);
            const outcome = checkCombatEnd(run.combat);
            if (outcome === 'won') {
                flow.onCombatWon();
            } else if (outcome === 'lost') {
                flow.onCombatLost();
            }
        }
        if (key === 'e') {
            endPlayerTurn(run.combat);
            const outcome = checkCombatEnd(run.combat);
            if (outcome === 'won') {
                flow.onCombatWon();
            } else if (outcome === 'lost') {
                flow.onCombatLost();
            }
        }
    }
}

function handleRewardInput(events) {
    if (!run.reward) return;
    const reward = run.reward;
    const cardW = 140;
    const cardH = 190;
    const centerX = ctx.canvas.width / 2;
    const centerY = ctx.canvas.height / 2;
    for (const click of events.clicks) {
        for (let i = 0; i < 3; i++) {
            const card = reward.cards[i];
            const x = centerX - 250 + i * 180;
            const y = centerY - 120;
            if (click.x >= x && click.x <= x + cardW && click.y >= y && click.y <= y + cardH) {
                run.deck.push({ id: card.id, count: 1, upgrades: 0 });
                run.gold += reward.gold;
                flow.onRewardTaken();
                return;
            }
        }
    }
}

function handleRestInput(events) {
    if (!run || !run.mapState) return;
    for (const key of events.keys) {
        if (key === 'r' || key === 'c') {
            if (key === 'r') {
                run.hp = Math.min(run.maxHp, run.hp + BALANCE.REST_HEAL);
            }
            flow.onRestTaken();
        }
    }
    for (const click of events.clicks) {
        flow.onRestTaken();
    }
}

function handleTreasureInput(events) {
    if (!run.treasure) return;
    for (const click of events.clicks) {
        if (run.treasure.type === 'relic') {
            const relic = RELIC_CATALOG.find(r => r.id === run.treasure.relicId);
            if (relic) {
                run.relics.push({ ...relic });
            }
        } else {
            run.gold += run.treasure.gold || 50;
        }
        flow.onTreasureTaken();
        return;
    }
}

function handleShopInput(events) {
    if (!run.shop) return;
    for (const key of events.keys) {
        if (key === 'escape' || key === 'q') { flow.onShopPurchase(); return; }
    }
    const shop = run.shop;
    const cardW = 140;
    const cardH = 40;
    for (const click of events.clicks) {
        for (let i = 0; i < shop.cards.length && i < 5; i++) {
            const card = shop.cards[i];
            const x = 20 + i * (cardW + 10);
            const y = 220;
            if (click.x >= x && click.x <= x + cardW && click.y >= y && click.y <= y + cardH) {
                if (run.gold >= card.price && card.type !== 'power') {
                    run.gold -= card.price;
                    run.deck.push({ id: card.id, count: 1, upgrades: 0 });
                    flow.onShopPurchase();
                    return;
                }
            }
        }
        if (shop.relic) {
            const relic = RELIC_CATALOG.find(r => r.id === shop.relic.id);
            if (relic && run.gold >= shop.relic.price) {
                run.gold -= shop.relic.price;
                run.relics.push({ ...relic });
                flow.onShopPurchase();
                return;
            }
        }
    }
}

export { paintCard, spawnBurst, updateBursts, PALETTE, BALANCE };