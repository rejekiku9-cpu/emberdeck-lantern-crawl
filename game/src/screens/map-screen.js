import { availableNodes } from '../map/map-state.js';

const CANVAS_W = 1280;
const CANVAS_H = 720;
const MAP_Y_MIN = 60;
const MAP_Y_MAX = 660;
const MAP_Y_RANGE = MAP_Y_MAX - MAP_Y_MIN;
const NODE_RADIUS = 28;
const NODE_DIAMETER = 56;

export function paintMap(ctx, run, timeMs) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#232e4d';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = '#e8e4d8';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`HP: ${run.hp}/${run.maxHp}`, 10, 25);
    ctx.fillText(`Gold: ${run.gold}`, 120, 25);
    ctx.fillText(`Deck: ${run.deck.length}`, 220, 25);
    ctx.fillText(`Floor: ${run.floor}`, 340, 25);
    
    const mapState = run.mapState;
    if (!mapState) return;
    
    const map = mapState.map;
    const nodesByFloor = {};
    for (const node of map.nodes) {
        if (!nodesByFloor[node.floor]) nodesByFloor[node.floor] = [];
        nodesByFloor[node.floor].push(node);
    }
    for (const floor in nodesByFloor) {
        nodesByFloor[floor].sort((a, b) => a.id.localeCompare(b.id));
    }
    
    paintConnections(ctx, map, nodesByFloor, timeMs);
    paintNodes(ctx, map, nodesByFloor, mapState, timeMs);
    
    renderTooltip(ctx, run, timeMs);
}

function paintConnections(ctx, map, nodesByFloor, timeMs) {
    ctx.strokeStyle = '#5a6b8c';
    ctx.setLineDash([4, 4]);
    
    for (const node of map.nodes) {
        if (!node.next || node.next.length === 0) continue;
        
        const floorNodes = nodesByFloor[node.floor] || [];
        const nodeIndex = floorNodes.findIndex(n => n.id === node.id);
        const x = nodeIndex < 0 ? 0 : getPosition(nodeIndex, floorNodes.length);
        const y = MAP_Y_MAX - node.floor * (MAP_Y_RANGE / 8);
        
        for (const nextId of node.next) {
            const nextNode = map.nodes.find(n => n.id === nextId);
            if (!nextNode) continue;
            
            const nextFloorNodes = nodesByFloor[nextNode.floor] || [];
            const nextIndex = nextFloorNodes.findIndex(n => n.id === nextNode.id);
            const x2 = nextIndex < 0 ? 0 : getPosition(nextIndex, nextFloorNodes.length);
            const y2 = MAP_Y_MAX - nextNode.floor * (MAP_Y_RANGE / 8);
            
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
    }
    
    ctx.setLineDash([]);
}

function getPosition(index, count) {
    if (count <= 1) return CANVAS_W / 2;
    const margin = 60;
    const availableWidth = CANVAS_W - 2 * margin;
    const step = availableWidth / (count - 1);
    return margin + index * step;
}

function paintNodes(ctx, map, nodesByFloor, mapState, timeMs) {
    const visited = mapState.visited;
    const currentNodeId = mapState.currentNodeId;
    const available = availableNodes(mapState);
    const availableSet = new Set(available.map(n => n.id));
    
    for (const node of map.nodes) {
        const floor = node.floor;
        const y = MAP_Y_MAX - floor * (MAP_Y_RANGE / 8);
        const floorNodes = nodesByFloor[floor] || [];
        const nodeIndex = floorNodes.findIndex(n => n.id === node.id);
        const x = getPosition(nodeIndex, floorNodes.length);
        
        const isVisited = visited.has(node.id);
        const isCurrent = currentNodeId === node.id;
        const isAvailable = availableSet.has(node.id);
        
        if (isAvailable) {
            const pulse = Math.sin(timeMs / 300) * 4 + 4;
            ctx.fillStyle = '#d4af37';
            ctx.beginPath();
            ctx.arc(x, y, NODE_RADIUS + pulse, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, NODE_RADIUS + pulse + 4, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        if (isVisited) {
            ctx.fillStyle = '#4a5578';
        } else {
            ctx.fillStyle = '#9aa7c0';
        }
        
        if (isCurrent) {
            ctx.fillStyle = '#f2a65a';
        }
        
        ctx.beginPath();
        ctx.arc(x, y, NODE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#e8e4d8';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        paintNodeGlyph(ctx, node.kind, x, y);
        
        if (isCurrent) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function paintNodeGlyph(ctx, kind, x, y) {
    ctx.save();
    ctx.translate(x, y);
    
    switch (kind) {
        case 'start':
            paintLanternOrb(ctx);
            break;
        case 'combat':
            paintCrossedSwords(ctx);
            break;
        case 'elite':
            paintSkullDiamond(ctx);
            break;
        case 'rest':
            paintCampfire(ctx);
            break;
        case 'treasure':
            paintChest(ctx);
            break;
        case 'shop':
            paintCoin(ctx);
            break;
        case 'boss':
            paintBossLanternSkull(ctx);
            break;
    }
    
    ctx.restore();
}

function paintLanternOrb(ctx) {
    ctx.fillStyle = '#f2a65a';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
}

function paintCrossedSwords(ctx) {
    ctx.strokeStyle = '#e8e4d8';
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(0, -8);
    ctx.lineTo(0, -22);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.lineTo(0, 8);
    ctx.lineTo(0, 22);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(0, -8);
    ctx.lineTo(0, -22);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(14, 8);
    ctx.lineTo(0, 8);
    ctx.lineTo(0, 22);
    ctx.stroke();
}

function paintSkullDiamond(ctx) {
    ctx.fillStyle = '#c05070';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(0, -14);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    
    ctx.strokeStyle = '#c05070';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath();
    ctx.arc(-4, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(4, -2, 2, 0, Math.PI * 2);
    ctx.fill();
}

function paintCampfire(ctx) {
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.lineTo(0, -16);
    ctx.lineTo(10, 6);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#ff8c00';
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(0, -12);
    ctx.lineTo(6, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(0, -10);
    ctx.lineTo(2, -6);
    ctx.closePath();
    ctx.fill();
}

function paintChest(ctx) {
    ctx.fillStyle = '#35d0c0';
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(8, 16);
    ctx.lineTo(-8, 16);
    ctx.closePath();
    ctx.fill();
    
    ctx.strokeStyle = '#2ca58f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(8, 16);
    ctx.lineTo(-8, 16);
    ctx.stroke();
    
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(6, 2);
    ctx.lineTo(5, 12);
    ctx.lineTo(-5, 12);
    ctx.closePath();
    ctx.fill();
}

function paintCoin(ctx) {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#e0b840';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(2, 0);
    ctx.stroke();
}

function paintBossLanternSkull(ctx) {
    ctx.save();
    
    ctx.fillStyle = '#c05070';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#a04050';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = '#f2a65a';
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-4, -16);
    ctx.lineTo(0, -10);
    ctx.lineTo(4, -16);
    ctx.lineTo(8, -2);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath();
    ctx.arc(-4, 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(4, 2, 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function renderTooltip(ctx, run, timeMs) {
}

export function hitTestMapNode(run, x, y) {
    const mapState = run.mapState;
    if (!mapState) return null;
    
    const map = mapState.map;
    const available = availableNodes(mapState);
    const availableSet = new Set(available.map(n => n.id));
    
    for (const node of map.nodes) {
        const floor = node.floor;
        const nodeY = MAP_Y_MAX - floor * (MAP_Y_RANGE / 8);
        const floorNodes = map.nodes.filter(n => n.floor === floor).sort((a, b) => a.id.localeCompare(b.id));
        const nodeIndex = floorNodes.findIndex(n => n.id === node.id);
        const nodeX = getPosition(nodeIndex, floorNodes.length);
        const dist = Math.hypot(x - nodeX, y - nodeY);
        
        if (dist < NODE_RADIUS) {
            if (availableSet.has(node.id)) {
                return node;
            }
            if (mapState.currentNodeId === node.id) {
                return node;
            }
        }
    }
    return null;
}