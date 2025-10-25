import express from 'express';
import cors from 'cors';
import { loadGraph } from './graph/loader.js';
import { createApiRouter } from './api/routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Load graph at startup
console.log('Loading service graph...');
const graph = loadGraph();
console.log(`Graph loaded: ${graph.nodes.size} nodes, ${graph.edges.length} edges`);

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    graph: {
      nodes: graph.nodes.size,
      edges: graph.edges.length,
    }
  });
});

// API routes
app.use('/api', createApiRouter(graph));

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
