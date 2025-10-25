import type { Path } from './types.js';
import type { Graph } from './loader.js';

// Predicate function type
export type Predicate = (path: Path, graph: Graph) => boolean;

