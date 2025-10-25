import { useEffect, useMemo } from 'react';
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
}

export function GraphView({ nodes, edges }: GraphViewProps) {
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState([]);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState([]);

  // Convert backend nodes to React Flow nodes with automatic layout
  const convertedNodes = useMemo(() => {
    const layout = calculateLayout(nodes, edges);
    
    return nodes.map((node) => {
      const position = layout.get(node.name) || { x: 0, y: 0 };
      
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
        style: getNodeStyle(node),
        width: 160,
        height: 50,
      };
      return flowNode;
    });
  }, [nodes, edges]);

  // Convert backend edges to React Flow edges
  const convertedEdges = useMemo(() => {
    return edges.map((edge, index) => {
      const sourceNode = nodes.find(n => n.name === edge.from);
      const targetNode = nodes.find(n => n.name === edge.to);
      
      const edgeStyle = getEdgeStyle(sourceNode, targetNode);
      
      const flowEdge: FlowEdge = {
        id: `${edge.from}-${edge.to}-${index}`,
        source: edge.from,
        target: edge.to,
        type: 'floating',
        animated: false,
        style: { 
          stroke: edgeStyle.stroke,
          strokeWidth: edgeStyle.width,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edgeStyle.stroke,
          width: 18,
          height: 18,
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
