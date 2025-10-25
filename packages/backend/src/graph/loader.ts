import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import type { 
  RawGraph, 
  Node, 
  NormalizedEdge, 
  Path, 
  PathResult,
  Predicate 
} from '../types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Maximum depth to prevent infinite loops
const MAX_DEPTH = 10;

/**
 * Graph class encapsulating all graph operations
 */
export class Graph {
  nodes: Map<string, Node>;
  edges: NormalizedEdge[];
  adjacencyList: Map<string, string[]>;
  
  // Cached node sets for O(1) lookups
  private publicNodeIds: Set<string>;
  private vulnerableNodeIds: Set<string>;
  private sinkNodeIds: Set<string>;

  constructor(
    nodes: Map<string, Node>, 
    edges: NormalizedEdge[], 
    adjacencyList: Map<string, string[]>,
    publicNodeIds: Set<string>,
    vulnerableNodeIds: Set<string>,
    sinkNodeIds: Set<string>
  ) {
    this.nodes = nodes;
    this.edges = edges;
    this.adjacencyList = adjacencyList;
    this.publicNodeIds = publicNodeIds;
    this.vulnerableNodeIds = vulnerableNodeIds;
    this.sinkNodeIds = sinkNodeIds;
  }

  /**
   * Get all public nodes (optimized with caching)
   */
  getPublicNodes(): Node[] {
    return Array.from(this.publicNodeIds).map((name) => this.nodes.get(name)!);
  }

  /**
   * Get all nodes with vulnerabilities (optimized with caching)
   */
  getVulnerableNodes(): Node[] {
    return Array.from(this.vulnerableNodeIds).map((name) => this.nodes.get(name)!);
  }

  /**
   * Check if a node is a sink (optimized with caching)
   */
  isSinkNode(node: Node): boolean {
    return this.sinkNodeIds.has(node.name);
  }
  
  /**
   * Fast check if a node ID is public (O(1))
   */
  isPublicNode(nodeId: string): boolean {
    return this.publicNodeIds.has(nodeId);
  }
  
  /**
   * Fast check if a node ID is vulnerable (O(1))
   */
  isVulnerableNode(nodeId: string): boolean {
    return this.vulnerableNodeIds.has(nodeId);
  }
  
  /**
   * Fast check if a node ID is a sink (O(1))
   */
  isSinkNodeById(nodeId: string): boolean {
    return this.sinkNodeIds.has(nodeId);
  }

  /**
   * Find all paths in the graph that satisfy the given predicates
   */
  findPaths(predicates: Predicate[], startNodes?: string[]): PathResult {
    const allPaths: Path[] = [];
    const nodesToExplore = startNodes || Array.from(this.nodes.keys());

    // Find paths starting from each node
    for (const startNode of nodesToExplore) {
      if (!this.nodes.has(startNode)) continue;

      const pathsFromNode = this.dfsTraversal(startNode);
      allPaths.push(...pathsFromNode);
    }

    // Filter paths by predicates
    const filteredPaths = allPaths.filter((path) => {
      return predicates.every((predicate) => predicate(path, this));
    });

    // Build subgraph from filtered paths
    const subgraph = this.buildSubgraph(filteredPaths);

    return {
      paths: filteredPaths,
      graph: subgraph,
    };
  }

  /**
   * Depth-first search to find all paths from a starting node
   */
  private dfsTraversal(startNode: string): Path[] {
    const paths: Path[] = [];
    const visited = new Set<string>();

    const dfs = (currentNode: string, currentPath: Path, depth: number) => {
      // Add current node to path
      currentPath.push(currentNode);

      // Stop at max depth
      if (depth >= MAX_DEPTH) {
        paths.push([...currentPath]);
        currentPath.pop();
        return;
      }

      // Mark as visited for cycle detection
      visited.add(currentNode);

      const node = this.nodes.get(currentNode);
      const neighbors = this.adjacencyList.get(currentNode) || [];

      // If this is a sink node or has no neighbors, save the path
      if (neighbors.length === 0 || (node && this.isSinkNode(node))) {
        paths.push([...currentPath]);
      } else {
        // Continue exploring neighbors
        for (const neighbor of neighbors) {
          // Skip if already visited (cycle detection)
          if (!visited.has(neighbor)) {
            dfs(neighbor, currentPath, depth + 1);
          }
        }
      }

      // Backtrack
      visited.delete(currentNode);
      currentPath.pop();
    };

    dfs(startNode, [], 0);
    return paths;
  }

  /**
   * Build a subgraph containing only nodes and edges from the given paths
   */
  private buildSubgraph(paths: Path[]): { nodes: Node[]; edges: NormalizedEdge[] } {
    const nodeSet = new Set<string>();
    const edgeSet = new Set<string>();

    // Collect all nodes and edges from paths
    for (const path of paths) {
      for (let i = 0; i < path.length; i++) {
        nodeSet.add(path[i]);

        if (i < path.length - 1) {
          const edgeKey = `${path[i]}->${path[i + 1]}`;
          edgeSet.add(edgeKey);
        }
      }
    }

    // Build nodes array
    const nodes: Node[] = [];
    for (const nodeName of nodeSet) {
      const node = this.nodes.get(nodeName);
      if (node) {
        nodes.push(node);
      }
    }

    // Build edges array
    const edges: NormalizedEdge[] = [];
    for (const edgeKey of edgeSet) {
      const [from, to] = edgeKey.split('->');
      edges.push({ from, to });
    }

    return { nodes, edges };
  }
}

/**
 * Load and parse the graph from JSON file
 */
export function loadGraph(filePath?: string): Graph {
  const defaultPath = join(__dirname, '../../data/train-ticket-be.json');
  const path = filePath || defaultPath;

  const rawData = readFileSync(path, 'utf-8');
  const rawGraph: RawGraph = JSON.parse(rawData);

  return processGraph(rawGraph);
}

/**
 * Process raw graph into a structured format with adjacency list
 * Optimized: Single-pass processing with cache computation
 */
function processGraph(rawGraph: RawGraph): Graph {
  // Create nodes map and pre-compute cached sets in single pass
  const nodes = new Map<string, Node>();
  const publicNodeIds = new Set<string>();
  const vulnerableNodeIds = new Set<string>();
  const sinkNodeIds = new Set<string>();

  for (const node of rawGraph.nodes) {
    nodes.set(node.name, node);
    
    // Pre-compute cache sets while we're iterating
    if (node.publicExposed) {
      publicNodeIds.add(node.name);
    }
    if (node.vulnerabilities && node.vulnerabilities.length > 0) {
      vulnerableNodeIds.add(node.name);
    }
    if (node.kind === 'rds' || node.kind === 'sqs') {
      sinkNodeIds.add(node.name);
    }
  }

  // Normalize edges and build adjacency list
  const normalizedEdges: NormalizedEdge[] = [];
  const adjacencyList = new Map<string, string[]>();

  for (const edge of rawGraph.edges) {
    const from = edge.from;
    const toNodes = Array.isArray(edge.to) ? edge.to : [edge.to];

    for (const to of toNodes) {
      // Skip edges pointing to non-existent nodes
      if (!nodes.has(to)) {
        console.warn(`Warning: Edge references non-existent node: ${to}`);
        continue;
      }

      normalizedEdges.push({ from, to });

      // Build adjacency list - optimized with get/set pattern
      const neighbors = adjacencyList.get(from);
      if (neighbors) {
        neighbors.push(to);
      } else {
        adjacencyList.set(from, [to]);
      }
    }
  }

  return new Graph(nodes, normalizedEdges, adjacencyList, publicNodeIds, vulnerableNodeIds, sinkNodeIds);
}


