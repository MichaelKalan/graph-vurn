import type { Node } from '../../../backend/src/graph/types';

/**
 * Color theme for different node types
 */
export const NODE_COLORS = {
  public: {
    background: '#eff6ff',
    border: '#3b82f6',
    text: '#1e40af',
    shadow: '0 4px 8px rgba(59, 130, 246, 0.2)',
  },
  vulnerable: {
    background: '#fef2f2',
    border: '#ef4444',
    text: '#991b1b',
    shadow: '0 4px 8px rgba(239, 68, 68, 0.2)',
  },
  sink: {
    background: '#f0fdf4',
    border: '#10b981',
    text: '#065f46',
    shadow: '0 4px 8px rgba(16, 185, 129, 0.2)',
  },
  default: {
    background: '#f8fafc',
    border: '#cbd5e1',
    text: '#1e293b',
    shadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
  },
};

/**
 * Edge color configuration
 */
export const EDGE_COLORS = {
  vulnerable: { stroke: '#f87171', width: 2 },
  public: { stroke: '#60a5fa', width: 2 },
  default: { stroke: '#e2e8f0', width: 1 }, // Even lighter for less clutter
};

/**
 * Determine node category based on properties
 */
export function getNodeCategory(node: Node): keyof typeof NODE_COLORS {
  if (node.publicExposed) return 'public';
  if (node.vulnerabilities && node.vulnerabilities.length > 0) return 'vulnerable';
  if (node.kind === 'rds' || node.kind === 'sqs') return 'sink';
  return 'default';
}

/**
 * Get CSS styles for a node based on its properties
 */
export function getNodeStyle(node: Node): {
  backgroundColor: string;
  border: string;
  borderRadius: string;
  padding: string;
  color: string;
  fontSize: string;
  fontWeight: string;
  width: string;
  height: string;
  boxShadow: string;
  lineHeight: string;
  display: string;
  alignItems: string;
  justifyContent: string;
} {
  const category = getNodeCategory(node);
  const colors = NODE_COLORS[category];

  return {
    backgroundColor: colors.background,
    border: `2px solid ${colors.border}`,
    borderRadius: '4px',
    padding: '6px 8px',
    color: colors.text,
    fontSize: '10px',
    fontWeight: '600',
    width: '160px',
    height: '50px',
    boxShadow: colors.shadow,
    lineHeight: '1.2',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
}

/**
 * Get edge styling based on source and target nodes
 */
export function getEdgeStyle(sourceNode?: Node, targetNode?: Node) {
  // Highlight edges to vulnerable nodes
  if (targetNode?.vulnerabilities && targetNode.vulnerabilities.length > 0) {
    return EDGE_COLORS.vulnerable;
  }
  
  // Highlight edges from public nodes
  if (sourceNode?.publicExposed) {
    return EDGE_COLORS.public;
  }
  
  return EDGE_COLORS.default;
}

/**
 * Get color for minimap based on node type
 */
export function getMinimapNodeColor(node: Node): string {
  const category = getNodeCategory(node);
  return NODE_COLORS[category].border;
}

/**
 * Check if node has high severity vulnerabilities
 */
export function hasHighSeverityVulnerability(node: Node): boolean {
  return node.vulnerabilities?.some((v) => v.severity === 'high') || false;
}

