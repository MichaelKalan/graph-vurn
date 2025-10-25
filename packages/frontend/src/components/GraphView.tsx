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
  MarkerType,
  EdgeTypes,
  NodeMouseHandler,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { Node, NormalizedEdge } from '../../../backend/src/graph/types';
import { calculateLayout } from '../utils/graphLayout';
import { getNodeStyle, getEdgeStyle, getMinimapNodeColor } from '../utils/nodeStyles';
import { renderNodeLabel } from '../utils/nodeLabel';
import { FloatingEdge } from './FloatingEdge';

// Define custom edge types
const edgeTypes: EdgeTypes = {
  floating: FloatingEdge,
};

interface GraphViewProps {
  nodes: Node[];
  edges: NormalizedEdge[];
  onNodeClick?: (node: Node) => void;
  onBackgroundClick?: () => void;
  selectedNodeName?: string | null;
}

export function GraphView({ nodes, edges, onNodeClick, onBackgroundClick, selectedNodeName }: GraphViewProps) {
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState([]);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);

  // Sync external selection state (from ESC key or sidebar close)
  React.useEffect(() => {
    if (selectedNodeName === null) {
      setSelectedNodeId(null);
    }
  }, [selectedNodeName]);

  // Handle node click
  const handleNodeClick: NodeMouseHandler = (_event, clickedNode) => {
    const node = nodes.find(n => n.name === clickedNode.id);
    if (node && onNodeClick) {
      onNodeClick(node);
    }
    setSelectedNodeId(clickedNode.id);
  };

  // Clear selection when clicking on background
  const handlePaneClick = () => {
    setSelectedNodeId(null);
    if (onBackgroundClick) {
      onBackgroundClick();
    }
  };

  // Calculate connected nodes for highlighting
  const connectedNodeIds = useMemo(() => {
    if (!selectedNodeId) return new Set<string>();

    const connected = new Set<string>();
    connected.add(selectedNodeId);

    // Find all edges connected to the selected node
    edges.forEach((edge) => {
      if (edge.from === selectedNodeId) {
        connected.add(edge.to); // Outgoing connections
      }
      if (edge.to === selectedNodeId) {
        connected.add(edge.from); // Incoming connections
      }
    });

    return connected;
  }, [selectedNodeId, edges]);

  // Convert backend nodes to React Flow nodes with automatic layout
  const convertedNodes = useMemo(() => {
    const layout = calculateLayout(nodes, edges);
    
    return nodes.map((node) => {
      const position = layout.get(node.name) || { x: 0, y: 0 };
      const isConnected = connectedNodeIds.has(node.name);
      const isDimmed = selectedNodeId !== null && !isConnected;
      const isHighlighted = selectedNodeId !== null && isConnected;
      
      const baseStyle = getNodeStyle(node);
      
      // Make border darker and thicker when highlighted
      let borderStyle = baseStyle.border;
      if (isHighlighted) {
        // Extract the color from the border and make it darker
        const borderColor = baseStyle.border?.toString().match(/#[0-9a-f]{6}/i)?.[0];
        if (borderColor) {
          // Convert to darker shade
          const darkerColor = getDarkerColor(borderColor);
          borderStyle = `3px solid ${darkerColor}`;
        }
      }
      
      const flowNode: FlowNode = {
        id: node.name,
        data: {
          label: renderNodeLabel(node),
          node: node,
        },
        position,
        type: 'default',
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
        style: {
          ...baseStyle,
          border: borderStyle,
          opacity: isDimmed ? 0.3 : 1,
          transition: 'opacity 0.3s ease, transform 0.2s ease, border 0.3s ease',
        },
        width: 160,
        height: 50,
      };
      return flowNode;
    });
  }, [nodes, edges, selectedNodeId, connectedNodeIds]);

  // Helper function to make colors darker
  function getDarkerColor(hex: string): string {
    // Convert hex to RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    
    // Darken by reducing each channel by 30%
    const darkerR = Math.max(0, Math.floor(r * 0.7));
    const darkerG = Math.max(0, Math.floor(g * 0.7));
    const darkerB = Math.max(0, Math.floor(b * 0.7));
    
    // Convert back to hex
    return `#${darkerR.toString(16).padStart(2, '0')}${darkerG.toString(16).padStart(2, '0')}${darkerB.toString(16).padStart(2, '0')}`;
  }

  // Convert backend edges to React Flow edges
  const convertedEdges = useMemo(() => {
    return edges.map((edge, index) => {
      const sourceNode = nodes.find(n => n.name === edge.from);
      const targetNode = nodes.find(n => n.name === edge.to);
      
      const edgeStyle = getEdgeStyle(sourceNode, targetNode);
      
      // Check if this edge is connected to the selected node
      const isConnected = selectedNodeId === null || 
                          edge.from === selectedNodeId || 
                          edge.to === selectedNodeId;
      const isDimmed = selectedNodeId !== null && !isConnected;
      const isAnimated = isConnected && selectedNodeId !== null;
      
      // Make default (gray) edges darker when animated to stand out
      let strokeColor = edgeStyle.stroke;
      if (isAnimated && edgeStyle.stroke === '#e2e8f0') {
        strokeColor = '#64748b'; // Darker gray for animated default edges
      }
      
      const flowEdge: FlowEdge = {
        id: `${edge.from}-${edge.to}-${index}`,
        source: edge.from,
        target: edge.to,
        type: 'floating',
        animated: isAnimated,
        style: { 
          stroke: isDimmed ? '#e2e8f0' : strokeColor,
          strokeWidth: isAnimated ? edgeStyle.width + 1 : edgeStyle.width,
          opacity: isDimmed ? 0.2 : 1,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          transition: 'all 0.3s ease',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isDimmed ? '#e2e8f0' : strokeColor,
          width: 18,
          height: 18,
        },
      };
      return flowEdge;
    });
  }, [edges, nodes, selectedNodeId]);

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
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{
          padding: 0.1,
          maxZoom: 1.2,
          minZoom: 0.3,
        }}
        minZoom={0.1}
        maxZoom={2}
        defaultEdgeOptions={{
          type: 'floating',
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
            return getMinimapNodeColor(n);
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
      </ReactFlow>
    </div>
  );
}
