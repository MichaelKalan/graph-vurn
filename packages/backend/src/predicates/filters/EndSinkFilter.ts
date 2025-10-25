import type { Path, FilterDefinition } from '../../types/index.js';
import type { Graph } from '../../graph/loader.js';

/**
 * Filter: Path must end at a sink node (RDS or SQS)
 * Optimized: Uses cached sink node set for O(1) lookup
 */
export const EndSinkFilter: FilterDefinition = {
  name: 'endSink',
  
  description: 'Path must end at a sink node (RDS or SQS)',
  
  predicate: (path: Path, graph: Graph): boolean => {
    if (path.length === 0) return false;
    return graph.isSinkNodeById(path[path.length - 1]);
  },
};
