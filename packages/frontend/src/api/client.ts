import type { Node, NormalizedEdge } from '../../../backend/src/graph/types';

export interface FilterState {
  startPublic: boolean;
  hasVulnerability: boolean;
  endSink: boolean;
}

export interface PathResult {
  filters: FilterState;
  pathCount: number;
  nodeCount: number;
  edgeCount: number;
  paths: string[][];
  graph: {
    nodes: Node[];
    edges: NormalizedEdge[];
  };
}

export interface FilterDefinition {
  name: string;
  description: string;
}

const API_BASE = '/api';

export async function fetchFilters(): Promise<FilterDefinition[]> {
  const response = await fetch(`${API_BASE}/filters`);
  if (!response.ok) {
    throw new Error('Failed to fetch filters');
  }
  const data = await response.json();
  return data.filters;
}

export async function fetchPaths(filters: FilterState): Promise<PathResult> {
  const params = new URLSearchParams();
  
  Object.entries(filters).forEach(([key, value]) => {
    params.append(key, value.toString());
  });

  const response = await fetch(`${API_BASE}/routes?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch paths');
  }
  
  return response.json();
}

