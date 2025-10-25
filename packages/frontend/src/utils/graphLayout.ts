import dagre from 'dagre';
import type { Node, NormalizedEdge } from '../../../backend/src/graph/types';

/**
 * Graph layout configuration
 */
export interface LayoutConfig {
  direction: 'TB' | 'LR' | 'BT' | 'RL';
  nodeWidth: number;
  nodeHeight: number;
  nodeSep: number;
  rankSep: number;
  edgeSep: number;
  marginX: number;
  marginY: number;
}

/**
 * Position of a node in 2D space
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * Default layout configuration for hierarchical graphs
 */
export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  direction: 'TB', // Top to bottom
  nodeWidth: 160,
  nodeHeight: 50,
  nodeSep: 60,     // Horizontal spacing between nodes at same rank
  rankSep: 60,     // Vertical spacing between ranks
  edgeSep: 20,
  marginX: 20,
  marginY: 20,
};

/**
 * Calculate graph layout using Dagre algorithm
 * Dagre automatically handles node placement to minimize edge crossings
 */
export function calculateLayout(
  nodes: Node[],
  edges: NormalizedEdge[],
  config: Partial<LayoutConfig> = {}
): Map<string, Position> {
  const finalConfig = { ...DEFAULT_LAYOUT_CONFIG, ...config };
  
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  
  // Configure the graph layout
  dagreGraph.setGraph({
    rankdir: finalConfig.direction,
    align: 'DL',        // Align nodes down-left for better packing
    nodesep: finalConfig.nodeSep,
    ranksep: finalConfig.rankSep,
    edgesep: finalConfig.edgeSep,
    marginx: finalConfig.marginX,
    marginy: finalConfig.marginY,
    acyclicer: 'greedy',
    ranker: 'longest-path', // Better for showing critical paths
  });
  
  // Add nodes to the graph
  nodes.forEach((node) => {
    dagreGraph.setNode(node.name, {
      width: finalConfig.nodeWidth,
      height: finalConfig.nodeHeight,
    });
  });
  
  // Add edges to the graph
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.from, edge.to);
  });
  
  // Perform the layout calculation
  dagre.layout(dagreGraph);
  
  // Extract and convert positions
  return extractPositions(dagreGraph, nodes, finalConfig);
}

/**
 * Extract node positions from Dagre graph
 * Converts center-based positions to top-left positions for React Flow
 */
function extractPositions(
  dagreGraph: dagre.graphlib.Graph,
  nodes: Node[],
  config: LayoutConfig
): Map<string, Position> {
  const positions = new Map<string, Position>();
  
  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.name);
    
    if (nodeWithPosition) {
      // Dagre returns center positions, React Flow expects top-left
      positions.set(node.name, {
        x: nodeWithPosition.x - config.nodeWidth / 2,
        y: nodeWithPosition.y - config.nodeHeight / 2,
      });
    } else {
      // Fallback for nodes without position
      positions.set(node.name, { x: 0, y: 0 });
    }
  });
  
  return positions;
}

/**
 * Get layout configuration presets
 */
export const LAYOUT_PRESETS = {
  topDown: {
    direction: 'TB' as const,
    nodeSep: 150,
    rankSep: 120,
  },
  leftRight: {
    direction: 'LR' as const,
    nodeSep: 120,
    rankSep: 250,
  },
  compact: {
    direction: 'TB' as const,
    nodeSep: 100,
    rankSep: 80,
  },
  spacious: {
    direction: 'TB' as const,
    nodeSep: 200,
    rankSep: 150,
  },
};

