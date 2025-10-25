// Node types in the graph
export type NodeKind = 'service' | 'rds' | 'sqs';

// Vulnerability information
export interface Vulnerability {
  file: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  metadata: {
    cwe: string;
  };
}

// Node in the service graph
export interface Node {
  name: string;
  kind: NodeKind;
  language?: string;
  path?: string;
  publicExposed?: boolean;
  vulnerabilities?: Vulnerability[];
  metadata?: Record<string, any>;
}

// Edge representing a dependency
export interface Edge {
  from: string;
  to: string | string[];
}

// Normalized edge (always has single 'to')
export interface NormalizedEdge {
  from: string;
  to: string;
}

// Raw graph structure from JSON
export interface RawGraph {
  nodes: Node[];
  edges: Edge[];
}

// A path through the graph
export type Path = string[];

// Result of path finding
export interface PathResult {
  paths: Path[];
  graph: {
    nodes: Node[];
    edges: NormalizedEdge[];
  };
}

