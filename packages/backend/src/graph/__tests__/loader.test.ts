import { loadGraph } from '../loader.js';
import type { Node, NormalizedEdge } from '../../types/index.js';

describe('Graph Loader', () => {
  test('should load graph successfully', () => {
    const graph = loadGraph();
    
    expect(graph.nodes.size).toBeGreaterThan(0);
    expect(graph.edges.length).toBeGreaterThan(0);
    expect(graph.adjacencyList.size).toBeGreaterThan(0);
  });

  test('should identify public nodes', () => {
    const graph = loadGraph();
    const publicNodes = graph.getPublicNodes();
    
    expect(publicNodes.length).toBeGreaterThan(0);
    expect(publicNodes.every((node) => node.publicExposed === true)).toBe(true);
  });

  test('should identify vulnerable nodes', () => {
    const graph = loadGraph();
    const vulnerableNodes = graph.getVulnerableNodes();
    
    expect(vulnerableNodes.length).toBeGreaterThan(0);
    expect(vulnerableNodes.every((node) => 
      node.vulnerabilities && node.vulnerabilities.length > 0
    )).toBe(true);
  });

  test('should identify sink nodes', () => {
    const graph = loadGraph();
    const postgresNode = graph.nodes.get('prod-postgresdb');
    const sqsNode = graph.nodes.get('prod-sqs');
    
    expect(postgresNode).toBeDefined();
    expect(sqsNode).toBeDefined();
    expect(graph.isSinkNode(postgresNode!)).toBe(true);
    expect(graph.isSinkNode(sqsNode!)).toBe(true);
  });
});

