/**
 * Core type definitions for the graph visualization system
 * All types in one place to avoid circular dependencies
 */

// ============================================================================
// Graph Types
// ============================================================================

/**
 * Node types in the service graph
 */
export type NodeKind = 'service' | 'rds' | 'sqs';

/**
 * Vulnerability information for a node
 */
export interface Vulnerability {
  file: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  metadata: {
    cwe: string;
  };
}

/**
 * Node in the service graph
 */
export interface Node {
  name: string;
  kind: NodeKind;
  language?: string;
  path?: string;
  publicExposed?: boolean;
  vulnerabilities?: Vulnerability[];
  metadata?: Record<string, any>;
}

/**
 * Edge representing a dependency (raw format from JSON)
 */
export interface Edge {
  from: string;
  to: string | string[];
}

/**
 * Normalized edge (always has single 'to')
 */
export interface NormalizedEdge {
  from: string;
  to: string;
}

/**
 * Raw graph structure from JSON file
 */
export interface RawGraph {
  nodes: Node[];
  edges: Edge[];
}

/**
 * A path through the graph (array of node names)
 */
export type Path = string[];

/**
 * Result of path finding operation
 */
export interface PathResult {
  paths: Path[];
  graph: {
    nodes: Node[];
    edges: NormalizedEdge[];
  };
}

// ============================================================================
// Filter Types
// ============================================================================

/**
 * Predicate function type for filtering paths
 * Note: Graph type is any here to avoid circular dependency
 * The actual Graph class is defined in loader.ts
 */
export type Predicate = (path: Path, graph: any) => boolean;

/**
 * Filter definition structure
 */
export interface FilterDefinition {
  name: string;
  description: string;
  predicate: Predicate;
}

/**
 * Filter parameters from query string (dynamic based on registry)
 */
export type FilterParams = Record<string, boolean>;

// ============================================================================
// API Types
// ============================================================================

/**
 * Extended Express Request with custom filter properties
 */
export interface RequestWithFilters {
  filters?: FilterParams;
  activeFilters?: string[];
  predicates?: Predicate[];
}

