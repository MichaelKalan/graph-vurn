import React, { useEffect, useMemo } from 'react';
import ReactFlow, {
  Node as FlowNode,
  Edge as FlowEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Position,
} from 'reactflow';
import dagre from 'dagre';
import 'reactflow/dist/style.css';
import type { Node, NormalizedEdge } from '../../../backend/src/graph/types';

interface GraphViewProps {
  nodes: Node[];
  edges: NormalizedEdge[];
}

// Node dimensions for layout calculation
const NODE_WIDTH = 220;
const NODE_HEIGHT = 80;

export function GraphView({ nodes, edges }: GraphViewProps) {
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState([]);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState([]);

  // Convert backend nodes to React Flow nodes with Dagre layout
  const convertedNodes = useMemo(() => {
    const layout = calculateDagreLayout(nodes, edges);
    
    return nodes.map((node) => {
      const position = layout.get(node.name) || { x: 0, y: 0 };
      
      const flowNode: FlowNode = {
        id: node.name,
        data: {
          label: (
            <div className="node-label">
              <div className="node-name">{node.name}</div>
              {node.publicExposed && (
                <div className="node-badge public-badge">Public</div>
              )}
              {node.vulnerabilities && node.vulnerabilities.length > 0 && (
                <div className="node-badge vuln-badge">
                  {node.vulnerabilities.length} vuln
                  {node.vulnerabilities.some(v => v.severity === 'high') && ' ⚠️'}
                </div>
              )}
              {(node.kind === 'rds' || node.kind === 'sqs') && (
                <div className="node-badge sink-badge">{node.kind.toUpperCase()}</div>
              )}
            </div>
          ),
          node: node,
        },
        position,
        type: 'default',
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
        style: getNodeStyle(node),
      };
      return flowNode;
    });
  }, [nodes, edges]);

  // Convert backend edges to React Flow edges
  const convertedEdges = useMemo(() => {
    return edges.map((edge, index) => {
      // Check if edge connects vulnerable or public nodes
      const sourceNode = nodes.find(n => n.name === edge.from);
      const targetNode = nodes.find(n => n.name === edge.to);
      
      let strokeColor = '#94a3b8'; // default gray
      let strokeWidth = 2;
      
      // Highlight edges to vulnerable nodes
      if (targetNode?.vulnerabilities && targetNode.vulnerabilities.length > 0) {
        strokeColor = '#f87171'; // red for vulnerable
        strokeWidth = 2.5;
      }
      // Highlight edges from public nodes
      else if (sourceNode?.publicExposed) {
        strokeColor = '#60a5fa'; // blue for public
        strokeWidth = 2.5;
      }
      
      const flowEdge: FlowEdge = {
        id: `${edge.from}-${edge.to}-${index}`,
        source: edge.from,
        target: edge.to,
        animated: false,
        type: 'smoothstep',
        style: { 
          stroke: strokeColor,
          strokeWidth,
        },
        markerEnd: {
          type: 'arrowclosed',
          color: strokeColor,
          width: 20,
          height: 20,
        },
      };
      return flowEdge;
    });
  }, [edges, nodes]);

  useEffect(() => {
    setFlowNodes(convertedNodes);
    setFlowEdges(convertedEdges);
  }, [convertedNodes, convertedEdges, setFlowNodes, setFlowEdges]);

  if (nodes.length === 0) {
    return (
      <div className="graph-view empty">
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>No paths found</h3>
          <p>Try adjusting your filters to see results</p>
        </div>
      </div>
    );
  }

  return (
    <div className="graph-view">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{
          padding: 0.15,
          maxZoom: 0.9,
          minZoom: 0.5,
        }}
        minZoom={0.05}
        maxZoom={1.5}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: false,
        }}
        proOptions={{ hideAttribution: true }}
        attributionPosition="bottom-left"
      >
        <Background gap={16} size={1} color="#e2e8f0" />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const n = node.data.node as Node;
            if (n.publicExposed) return '#3b82f6';
            if (n.vulnerabilities && n.vulnerabilities.length > 0) return '#ef4444';
            if (n.kind === 'rds' || n.kind === 'sqs') return '#10b981';
            return '#94a3b8';
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
      </ReactFlow>
    </div>
  );
}

/**
 * Calculate layout using Dagre algorithm for professional graph visualization
 * Dagre automatically handles node placement to minimize edge crossings
 */
function calculateDagreLayout(
  nodes: Node[],
  edges: NormalizedEdge[]
): Map<string, { x: number; y: number }> {
  const dagreGraph = new dagre.graphlib.Graph();
  
  // Configure the graph
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: 'TB',      // Top to bottom layout
    align: 'UL',        // Align nodes to upper-left
    nodesep: 150,       // Horizontal spacing between nodes at same rank
    ranksep: 120,       // Vertical spacing between ranks (levels)
    edgesep: 80,        // Edge separation
    marginx: 80,
    marginy: 80,
    acyclicer: 'greedy', // Handle cycles
    ranker: 'network-simplex', // Better ranking algorithm
  });
  
  // Add nodes to the graph
  nodes.forEach((node) => {
    dagreGraph.setNode(node.name, {
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    });
  });
  
  // Add edges to the graph
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.from, edge.to);
  });
  
  // Perform the layout
  dagre.layout(dagreGraph);
  
  // Extract positions from Dagre
  const layout = new Map<string, { x: number; y: number }>();
  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.name);
    if (nodeWithPosition) {
      // Dagre returns center positions, but React Flow expects top-left
      layout.set(node.name, {
        x: nodeWithPosition.x - NODE_WIDTH / 2,
        y: nodeWithPosition.y - NODE_HEIGHT / 2,
      });
    }
  });
  
  return layout;
}

function getNodeStyle(node: Node): React.CSSProperties {
  let backgroundColor = '#f8fafc'; // default gray
  let borderColor = '#cbd5e1';
  let color = '#1e293b';
  let boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';

  // Public nodes - blue
  if (node.publicExposed) {
    backgroundColor = '#eff6ff';
    borderColor = '#3b82f6';
    color = '#1e40af';
    boxShadow = '0 4px 8px rgba(59, 130, 246, 0.2)';
  }
  // Vulnerable nodes - red
  else if (node.vulnerabilities && node.vulnerabilities.length > 0) {
    backgroundColor = '#fef2f2';
    borderColor = '#ef4444';
    color = '#991b1b';
    boxShadow = '0 4px 8px rgba(239, 68, 68, 0.2)';
  }
  // Sink nodes (infrastructure) - green
  else if (node.kind === 'rds' || node.kind === 'sqs') {
    backgroundColor = '#f0fdf4';
    borderColor = '#10b981';
    color = '#065f46';
    boxShadow = '0 4px 8px rgba(16, 185, 129, 0.2)';
  }

  return {
    backgroundColor,
    border: `2px solid ${borderColor}`,
    borderRadius: '8px',
    padding: '12px 16px',
    color,
    fontSize: '12px',
    fontWeight: '500',
    minWidth: '200px',
    maxWidth: '250px',
    boxShadow,
  };
}

