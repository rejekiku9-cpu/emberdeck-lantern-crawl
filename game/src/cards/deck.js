export function createStarterDeck(rng) {
    const cards = [];
    for (let i = 0; i < 5; i++) {
        cards.push({ id: 'lantern-swing', count: 1, upgrades: 0 });
    }
    for (let i = 0; i < 4; i++) {
        cards.push({ id: 'wax-guard', count: 1, upgrades: 0 });
    }
    cards.push({ id: 'snuff', count: 1, upgrades: 0 });
    return cards;
}

export function shuffleInPlace(cards, rng) {
    for (let i = cards.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
}

export function drawCards(deckState, n) {
    const { drawPile, discardPile, hand, rng } = deckState;
    const drawn = [];
    for (let i = 0; i < n; i++) {
        if (drawPile.length === 0) {
            drawPile.push(...discardPile);
            shuffleInPlace(drawPile, rng);
            discardPile.length = 0;
        }
        if (drawPile.length === 0) break;
        const card = drawPile.pop();
        hand.push(card);
        drawn.push(card);
    }
    return drawn;
}