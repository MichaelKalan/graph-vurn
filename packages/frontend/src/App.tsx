import { useState, useEffect } from 'react';
import { FilterPanel } from './components/FilterPanel';
import { GraphView } from './components/GraphView';
import { VulnerabilitySidebar } from './components/VulnerabilitySidebar';
import { fetchPaths } from './api/client';
import type { PathResult } from './api/client';
import type { Node } from '../../backend/src/graph/types';
import './App.css';

function App() {
  const [filters, setFilters] = useState<Record<string, boolean>>({
    startPublic: false,
    hasVulnerability: false,
    endSink: false,
  });
  const [result, setResult] = useState<PathResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  // Handle ESC key to close sidebar and defocus node
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedNode) {
        setSelectedNode(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedNode]);

  // Fetch paths when filters change
  useEffect(() => {
    setLoading(true);
    setError(null);

    fetchPaths(filters as any)
      .then(setResult)
      .catch((err) => {
        console.error('Error fetching paths:', err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilterChange = (filterName: string, value: boolean) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: value,
    }));
  };

  const handleNodeClick = (node: Node) => {
    setSelectedNode(node);
  };

  const handleCloseSidebar = () => {
    setSelectedNode(null);
  };

  return (
    <div className="app">
      <div className="app-container">
        {/* Floating Filters - Top Left */}
        <div className="floating-filters">
          <FilterPanel filters={filters} onFilterChange={handleFilterChange} />
        </div>

        {/* Main Graph Content */}
        <main className="main-content">
          {loading && (
            <div className="loading-overlay">
              <div className="spinner"></div>
              <p>Loading paths...</p>
            </div>
          )}

          {error && (
            <div className="error-message">
              <h3>Error</h3>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && result && (
            <GraphView 
              nodes={result.graph.nodes} 
              edges={result.graph.edges}
              onNodeClick={handleNodeClick}
              onBackgroundClick={handleCloseSidebar}
              selectedNodeName={selectedNode?.name ?? null}
            />
          )}
        </main>

        {/* Horizontal Legend - Bottom Right */}
        <div className="floating-legend">
          <div className="legend-title">Legend</div>
          <div className="legend-items-horizontal">
            <div className="legend-item">
              <span className="legend-color public"></span>
              <span>Public</span>
            </div>
            <div className="legend-item">
              <span className="legend-color vulnerable"></span>
              <span>Vulnerable</span>
            </div>
            <div className="legend-item">
              <span className="legend-color sink"></span>
              <span>Sink</span>
            </div>
            <div className="legend-item">
              <span className="legend-color default"></span>
              <span>Service</span>
            </div>
          </div>
        </div>

        {/* Vulnerability Sidebar */}
        {selectedNode && (
          <VulnerabilitySidebar 
            node={selectedNode}
            onClose={handleCloseSidebar}
          />
        )}
      </div>
    </div>
  );
}

export default App;
