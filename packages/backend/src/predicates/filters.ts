import type { Path } from '../graph/types.js';
import type { Predicate } from '../graph/pathfinder.js';
import type { Graph } from '../graph/loader.js';

/**
 * Filter: Path must start from a public node
 */
export const startPublicFilter: Predicate = (path: Path, graph: Graph): boolean => {
  if (path.length === 0) return false;

  const firstNode = graph.nodes.get(path[0]);
  return firstNode?.publicExposed === true;
};

/**
 * Filter: Path must contain at least one vulnerable node
 */
export const hasVulnerabilityFilter: Predicate = (path: Path, graph: Graph): boolean => {
  return path.some((nodeName) => {
    const node = graph.nodes.get(nodeName);
    return node?.vulnerabilities && node.vulnerabilities.length > 0;
  });
};

/**
 * Filter: Path must end at a sink node (RDS or SQS)
 */
export const endSinkFilter: Predicate = (path: Path, graph: Graph): boolean => {
  if (path.length === 0) return false;

  const lastNode = graph.nodes.get(path[path.length - 1]);
  return lastNode ? graph.isSinkNode(lastNode) : false;
};

