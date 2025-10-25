import { useState, useEffect } from 'react';
import { FilterPanel } from './components/FilterPanel';
import { GraphView } from './components/GraphView';
import { VulnerabilitySidebar } from './components/VulnerabilitySidebar';
import { Legend } from './components/Legend';
import { fetchPaths } from './api/client';
import type { PathResult } from './api/client';
import type { Node } from '../../backend/src/types';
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
    // Prevent duplicate calls using AbortController
    const abortController = new AbortController();
    
    setLoading(true);
    setError(null);

    fetchPaths(filters as any)
      .then((data) => {
        if (!abortController.signal.aborted) {
          setResult(data);
        }
      })
      .catch((err) => {
        if (!abortController.signal.aborted) {
          console.error('Error fetching paths:', err);
          setError(err.message);
        }
      })
      .finally(() => {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      });

    // Cleanup: abort on unmount or dependency change
    return () => {
      abortController.abort();
    };
  }, [JSON.stringify(filters)]); // Stable dependency based on serialized filters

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
              nodes={result.nodes} 
              edges={result.edges}
              onNodeClick={handleNodeClick}
              onBackgroundClick={handleCloseSidebar}
              selectedNodeName={selectedNode?.name ?? null}
            />
          )}
        </main>

        {/* Horizontal Legend - Bottom Right */}
        <Legend />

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
