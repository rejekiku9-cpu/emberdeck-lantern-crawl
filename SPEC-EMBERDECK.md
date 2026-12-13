You are building an original browser roguelike deckbuilder game called "EMBERDECK — a lantern-lit card crawl" in the CURRENT directory (an empty git repo). Work ONLY inside this directory. Create every file with your write/edit tools (never sed/echo/heredoc/bash for file contents).

Follow this spec EXACTLY, file-for-file, including every path and export name. Plain static ES modules, no build step, no network, no external libraries, no emoji in code or UI; all art drawn with Canvas 2D. Keyboard (1-5 to play cards, E to end turn, arrows/click for map) and mouse (click cards, click map nodes).

## Game overview
A complete single-run roguelike deckbuilder (Slay-the-Spire-like but original in theme and art): the player is a wandering lamplighter descending a dark tower of rooms. Each combat: draw a hand of cards, spend energy to play them, enemies telegraph intents, you defend, then map navigation room-to-room until the final boss room ends the run in victory or defeat. Card rewards after each combat; one relic choice at milestones; rest sites heal or upgrade.

## Visual identity (must be distinctive, dark ink + lantern warm)
Palette in src/palette.js as exported const PALETTE:
- page/canvas background deep ink #0b0e1a; combat floor slate panel #141a2c; hand panel #101526 with top edge highlight #232e4d;
- energy orb ember orange #f2a65a with inner glow #ffd166; health red #e06060; block/armor teal #35d0c0; poison green #7ee081;
- card face parchment-dark #1d2440, card border by type: attack #e08060, skill #35d0c0, power #c39be0; card text #e8e4d8; rarity gem: common #9aa7c0, uncommon #35d0c0, rare #ffd166;
- enemy bodies: shade #4a5578, husk #6a4a3a, wisp #8aa0d8, boss #c05070;
- intent icons drawn shapes: attack = red sword wedge, defend = teal shield arc, buff = violet up-chevron, debuff = green down-chevron, unknown = grey question diamond.
All rendering Canvas 2D on one canvas 1280x720, devicePixelRatio scaled. No images, no audio files required (a tiny WebAudio blip via oscillator on card play and hit is a plus, wrapped in try/catch).

## Files to create (one job per file, exact paths, all under game/)
game/index.html — title "EMBERDECK", meta charset, one canvas id="emberdeck-canvas" width 1280 height 720, one <script type="module" src="src/main.js">, link to style/emberdeck.css.
game/style/emberdeck.css — dark page, centered canvas, no scrollbars.
game/src/palette.js — PALETTE as above.
game/src/config/balance.js — export const BALANCE = { START_HP: 72, START_ENERGY: 3, HAND_SIZE: 5, DRAW_PER_TURN: 5, STARTER_DECK_SIZE: 10, MAP_FLOORS: 8, REST_HEAL: 24, RELIC_FLOORS: [3, 6], COMBAT_REWARD_CARDS: 3, BOSS_FLOOR: 8, MAX_HAND: 10 }.
game/src/cards/card-catalog.js — export const CARD_CATALOG: array of card definitions {id, name, cost, type:'attack'|'skill'|'power', rarity, damage?, block?, draw?, energyGain?, poison?, vulnerable?, weak?, heal?, maxHpUp?, upgrade:{name, cost?, damage?, block?, ...}, description(player, upgraded) }. At least 22 distinct cards across rarities. Starter deck: 5x Strike (6 dmg), 4x Guard (5 block), 1x Lamp Signal (draw 2), 0-cost. Original names only (Strike/Guard are generic ok): e.g. "Lantern Swing", "Wax Guard", "Oil Flare", "Snuff", "Wick Whip", "Ember Brand", "Candle Wall", "Dimming Hex", "Relight", "Moth Swarm" (poison), "Glass Polish" (remove debuffs), "Tower Climb" (energy gain + draw), "Lamp Oil Bomb", "Soot Cloud" (weak), "Beacon Call" (draw 3), "Eternal Flame" (power: +2 dmg each turn), "Wax Skin" (power: +3 block per turn), etc. No Slay the Spire card/enemy/relic names or art.
game/src/cards/deck.js — export function createStarterDeck(rng), export function shuffleInPlace(cards, rng), export function drawCards(deckState, n) respecting draw pile / discard pile / reshuffle, and upgrades persisted per card copy.
game/src/combat/enemy-catalog.js — export const ENEMY_CATALOG: enemy definitions {id, name, maxHp, moves:[{intent:'attack'|'defend'|'buff'|'debuff'|'attackDebuff'|'unknown', damage?, block?, poison?, vulnerable?, weak?, strength?, weight}], sprite:'shade'|'husk'|'wisp'|'sentinel'|'boss'}. At least 7 normal enemies + 2 elites + 1 boss "The Snuffed Chandelier" with multi-phase move pattern. Original designs: e.g. Wick Moth, Ashling, Tallow Knight, Gloom Husk, Smoke Wisp, Candelabra Sentinel, Wax Golem, elite Twin Snuffers, elite Smoldering Warden.
game/src/combat/enemy-behaviour.js — export function chooseMove(enemy, turnIndex, rng) picking weighted moves with at-most-two-turn repeat guard, export function buildIntent(enemy, move) returning intent object, export function scaleEnemy(enemy, floor) hp scaling by floor.
game/src/combat/combat-state.js — export function createCombat(deckState, enemies, relics, rng), export function startPlayerTurn(state) (energy reset, draw, apply start-of-turn relic/power effects), export function playCard(state, handIndex) validating cost/energy/targets, applying card effects with damage math (strength, vulnerable x1.5, weak x0.75, block absorbs first), export function endPlayerTurn(state) (discard hand, enemy block reset, enemy act: apply intents), export function applyEnemyIntents(state), export function checkCombatEnd(state) returns 'ongoing'|'won'|'lost'.
game/src/combat/damage-math.js — pure helpers: computeAttackDamage(base, strength, vulnerable, weak), applyBlock(remaining, block), export const POISON_TICK = true with tickPoison(state) applying poison at turn starts.
game/src/combat/floating-text.js — export function spawnFloatingText(list, x, y, text, color), export function updateFloatingTexts(list, dtMs) rise+fade.
game/src/relics/relic-catalog.js — export const RELIC_CATALOG: 8 original relics {id, name, description, apply hooks as flags, e.g. 'Brass Wick' +1 energy first turn, 'Tallow Charm' +6 max hp, 'Moth Sigil' poison deals +1, 'Glass Bell' draw 6 first turn, 'Ashen Ring' heal 3 after combat, 'Candle Stub' start each combat with 4 block, 'Lamplighter Lens' vulnerable lasts +1 turn, 'Wax Seal' first card each turn costs 0}. pickRelicChoices(rng, count).
game/src/map/map-generator.js — export function generateMap(rng) building BALANCE.MAP_FLOORS floors of nodes {id, floor, col, kind:'combat'|'elite'|'rest'|'shop'|'treasure'|'boss', next:[ids], x, y} with 2-3 branching paths that converge at the boss floor node. Node kind distribution: floor 1 combat, floors 2-7 combat 55% / rest 15% / treasure 10% / elite 15% (elite only floor>=3), shop 5%; boss node final floor with always 'boss'. Ensures every node reachable from start node (floor 0) and leads to boss.
game/src/map/map-state.js — export function createMapState(map, rng), export function availableNodes(mapState) nodes reachable this step, export function enterNode(mapState, nodeId) marking visited and returning node.
game/src/rewards/reward-flow.js — export function buildCombatRewards(floor, rng) gold + 3 card choices (rarity weighted by floor), export function buildTreasureLoot(rng) relic or gold, export function buildShopStock(rng) 5 cards + 1 relic with gold prices.
game/src/run/run-state.js — export function createRun(seed) full run object: hp, maxHp, gold, deck (deckState), relics, map, floor position, potions-free (no potions this design), rng source; export function endRunVictory(run)/endRunDefeat(run) building a run summary {result, floorsCleared, turnsInCombats, deckList}.
game/src/run/random-source.js — mulberry32-based createRng(seed) with .int(maxExclusive), .pick(arr), .weighted(items, weightKey).
game/src/screens/title-screen.js — export function paintTitle(ctx, timeMs): game name, tagline, "Press Enter to begin", small animated lantern glow.
game/src/screens/map-screen.js — export function paintMap(ctx, run, timeMs) and export function hitTestMapNode(run, x, y): vertical map of rooms drawn as small room glyphs connected by dotted lines, visited dimmed, current options glowing ember, boss at top with skull-lantern glyph, hp/gold/deck count header bar, tooltip on hover.
game/src/screens/combat-screen.js — export function paintCombat(ctx, state, timeMs): enemies top-center with hp bars, block shields, intent icons + damage number above each; player bottom-left portrait area with hp/block/energy orb big; hand fanned at bottom, card rectangles 150x210 with cost orb, name, type color border, rarity gem, description; draw/discard pile counts; end turn button; floating texts; hovered card raises; selected/targeting arrow to enemy.
game/src/screens/reward-screen.js — export function paintRewards(ctx, reward, timeMs) card choice trio + gold, click to take.
game/src/screens/rest-screen.js — export function paintRest(ctx, options, timeMs): Rest (heal) or Smith (upgrade a card, shows deck grid).
game/src/screens/shop-screen.js — export function paintShop(ctx, shop, gold, timeMs) with buy/greed.
game/src/screens/treasure-screen.js — simple chest open + relic/gold.
game/src/screens/gameover-screen.js — victory and defeat variants with run summary.
game/src/render/card-painter.js — shared card rectangle renderer paintCard(ctx, card, x, y, w, h, {raised, playable, hover}) used by combat/reward/shop screens.
game/src/render/ui-helpers.js — roundRect, glowPanel, textFit, paintIntentIcon(ctx, intent, x, y, size), paintHpBar, paintEnergyOrb, paintBlockBadge.
game/src/render/enemy-sprites.js — paintEnemy(ctx, enemy, x, y, timeMs) with per-sprite procedural shapes and idle bob, hurt flash tint, shake on hit.
game/src/render/particle-burst.js — export function spawnBurst(list, x, y, color), export function updateBursts(list, dtMs): small particle sparks on hits/card play.
game/src/input/input-router.js — export function createInputRouter(canvas): tracks mouse pos/click/hover and keydown queue, exposes pollEvents(); screens consume events each frame; keys 1-9 play card slot, E end turn, Enter confirm, Escape back.
game/src/ui/tooltip.js — hover tooltips for card keywords (vulnerable, weak, poison, block) and relics.
game/src/core/game-loop.js — requestAnimationFrame loop with dt clamp, export function startLoop(tickFn).
game/src/core/screen-manager.js — export function createScreenManager() with setScreen(name, data), update(dtMs, events), paint(ctx, timeMs); screens: title, map, combat, reward, rest, shop, treasure, gameover. Owns the run object.
game/src/core/screen-flow.js — the glue: after combat won -> reward screen; after reward -> map; entering node -> combat/rest/shop/treasure; boss win -> victory; hp<=0 -> defeat. Export function bindFlow(screenManager, run) wiring transitions.
game/src/audio/blips.js — WebAudio oscillator blips: playCard, hit, heal, uiClick; wrapped try/catch, lazily created AudioContext on first user gesture.
game/src/main.js — boots canvas, palette, screen manager, input router, loop; title -> new run on Enter.

## Balance and feel requirements
- Damage math must include strength, vulnerable (x1.5), weak (x0.75); block absorbs before hp; poison ticks at the start of the poisoned unit's turn and decrements.
- Enemy intents must show exact incoming damage number next to the icon and update when buffs change it.
- Cards unplayable (not enough energy or no valid target) render greyed; playable cards glow faintly.
- Playing a card: quick lift + burst particles + floating damage number; enemy hit shake; ending turn sweeps hand to discard with a brief animation (200ms).
- The map screen must clearly show the road ahead (all next nodes) and the whole remaining tower.
- A run ends: boss defeated = victory screen; hp 0 = defeat screen. Both show floors cleared and deck list.

## Constraints
- Every file one clear job, named for what it does, functions named for what they do (the judge sees an outline of file names + first declarations).
- No network, no fetch, no import of anything outside game/src and game/style.
- Total source under ~120KB so the dossier shows everything; keep index.html tiny.
- When done, verify: node --check on each .js? (they are ES modules; instead run a quick parse check with `node --input-type=module --check` not available — instead at minimum re-read index.html and confirm every import path exists). Do NOT start servers or browsers. Do NOT create files outside game/, style is inside game/. Do not commit to git.
- Create a file BUILD-NOTES.md at repo root listing every file created and any spec deviation.
