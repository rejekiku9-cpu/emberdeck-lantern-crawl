export function createMapState(map, rng) {
    return {
        map,
        visited: new Set(['f0n0']),
        currentNodeId: 'f0n0',
        rng,
    };
}

export function availableNodes(mapState) {
    const current = mapState.map.nodes.find(n => n.id === mapState.currentNodeId);
    if (!current) return [];
    const nodes = current.next
        .filter(id => !mapState.visited.has(id))
        .map(id => mapState.map.nodes.find(n => n.id === id));
    return nodes;
}

export function enterNode(mapState, nodeId) {
    mapState.visited.add(nodeId);
    mapState.currentNodeId = nodeId;
    const node = mapState.map.nodes.find(n => n.id === nodeId);
    return node;
}