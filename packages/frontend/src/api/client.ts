import type { Node, NormalizedEdge } from '../../../backend/src/types';

export interface FilterState {
  startPublic: boolean;
  hasVulnerability: boolean;
  endSink: boolean;
}

export interface PathResult {
  nodes: Node[];
  edges: NormalizedEdge[];
}

export interface FilterDefinition {
  name: string;
  description: string;
}

const API_BASE = '/api';

// Request deduplication cache
const requestCache = new Map<string, Promise<any>>();

/**
 * Deduplicate concurrent identical requests
 */
function deduplicateRequest<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  // Check if request is already in flight
  if (requestCache.has(key)) {
    return requestCache.get(key)!;
  }

  // Start new request
  const promise = fetcher()
    .finally(() => {
      // Remove from cache after completion
      requestCache.delete(key);
    });

  requestCache.set(key, promise);
  return promise;
}

export async function fetchFilters(): Promise<FilterDefinition[]> {
  return deduplicateRequest('filters', async () => {
    const response = await fetch(`${API_BASE}/filters`);
    if (!response.ok) {
      throw new Error('Failed to fetch filters');
    }
    const data = await response.json();
    return data.filters;
  });
}

export async function fetchPaths(filters: FilterState): Promise<PathResult> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    params.append(key, value.toString());
  });

  const cacheKey = `routes:${params.toString()}`;

  return deduplicateRequest(cacheKey, async () => {
    const response = await fetch(`${API_BASE}/routes?${params}`);
    if (!response.ok) {
      throw new Error('Failed to fetch paths');
    }

    return response.json();
  });
}

