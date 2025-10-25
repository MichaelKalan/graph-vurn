import { Router, Request, Response } from 'express';
import type { Graph } from '../graph/loader.js';
import { handleFilters, handlePredicates } from './middleware.js';
import { getAllFilters } from '../predicates/filterRegistry.js';

export function createApiRouter(graph: Graph): Router {
  const router = Router();

  /**
   * GET /api/filters
   * Get all available filters
   */
  router.get('/filters', (req: Request, res: Response) => {
    try {
      const filters = getAllFilters();
      res.json({
        filters: filters.map((f) => ({
          name: f.name,
          description: f.description,
        })),
      });
    } catch (error) {
      console.error('Error fetching filters:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * GET /api/routes
   * Find and return filtered paths through the service graph
   * 
   * Query params (all optional, boolean):
   * - Use GET /api/filters to see all available filters
   */
  router.get('/routes',
    handleFilters,
    handlePredicates,
    (req: Request, res: Response) => {
    try {
      const filters = req.filters!;
      const predicates = req.predicates!;

      // Determine starting nodes
      let startNodes: string[] | undefined;
      if (filters.startPublic) {
        // Only start from public nodes
        startNodes = graph.getPublicNodes().map((node) => node.name);
      }

      // Find paths using graph method
      const result = graph.findPaths(predicates, startNodes);

      res.json({
        filters: filters,
        pathCount: result.paths.length,
        nodeCount: result.graph.nodes.length,
        edgeCount: result.graph.edges.length,
        paths: result.paths,
        graph: result.graph,
      });
    } catch (error) {
      console.error('Error processing routes request:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * GET /api/graph
   * Get the full graph structure
   */
  router.get('/graph', (req: Request, res: Response) => {
    try {
      res.json({
        nodeCount: graph.nodes.size,
        edgeCount: graph.edges.length,
        nodes: Array.from(graph.nodes.values()),
        edges: graph.edges,
      });
    } catch (error) {
      console.error('Error fetching graph:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  return router;
}

