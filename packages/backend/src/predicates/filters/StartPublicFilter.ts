import type { Path, FilterDefinition } from '../../types/index.js';
import type { Graph } from '../../graph/loader.js';

/**
 * Filter: Path must start from a public node
 * Optimized: Uses cached public node set for O(1) lookup
 */
export const StartPublicFilter: FilterDefinition = {
  name: 'startPublic',
  
  description: 'Path must start from a public node',
  
  predicate: (path: Path, graph: Graph): boolean => {
    if (path.length === 0) return false;
    return graph.isPublicNode(path[0]);
  },
};
