import { useCallback } from 'react';
import { useStore, EdgeProps, Position } from 'reactflow';
import { getEdgeParams } from '../utils/floatingEdges';

/**
 * Custom floating edge component with smart routing to avoid node overlaps
 * Uses custom SVG path calculation for cleaner connections
 */
export function FloatingEdge({ id, source, target, markerEnd, style }: EdgeProps) {
  const sourceNode = useStore(useCallback((store) => store.nodeInternals.get(source), [source]));
  const targetNode = useStore(useCallback((store) => store.nodeInternals.get(target), [target]));

  if (!sourceNode || !targetNode) {
    return null;
  }

  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(sourceNode, targetNode);

  // Calculate smart path based on positions
  const edgePath = calculateSmartPath(sx, sy, tx, ty, sourcePos, targetPos);

  return (
    <g className="react-flow__edge">
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
        style={style}
        fill="none"
      />
    </g>
  );
}

/**
 * Calculate a smart path that routes around nodes
 */
function calculateSmartPath(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  sourcePos: Position,
  targetPos: Position
): string {
  const dx = tx - sx;
  const dy = ty - sy;
  
  // Calculate control points for smooth curves
  const distance = Math.sqrt(dx * dx + dy * dy);
  const curvature = Math.min(distance * 0.25, 40); // Limit curve intensity
  
  // Determine curve direction based on positions
  let path = `M ${sx},${sy}`;
  
  if (sourcePos === Position.Bottom && targetPos === Position.Top) {
    // Vertical flow (most common in TB layout)
    const midY = sy + (ty - sy) / 2;
    
    if (Math.abs(dx) < 10) {
      // Nearly straight down - simple curve
      path += ` C ${sx},${sy + curvature} ${tx},${ty - curvature} ${tx},${ty}`;
    } else {
      // Horizontal offset - S-curve
      path += ` C ${sx},${midY} ${tx},${midY} ${tx},${ty}`;
    }
  } else if (sourcePos === Position.Right && targetPos === Position.Left) {
    // Horizontal flow
    const midX = sx + (tx - sx) / 2;
    path += ` C ${midX},${sy} ${midX},${ty} ${tx},${ty}`;
  } else if (sourcePos === Position.Bottom && targetPos === Position.Left) {
    // Corner connection
    path += ` C ${sx},${sy + curvature} ${tx - curvature},${ty} ${tx},${ty}`;
  } else if (sourcePos === Position.Right && targetPos === Position.Top) {
    // Corner connection
    path += ` C ${sx + curvature},${sy} ${tx},${ty - curvature} ${tx},${ty}`;
  } else {
    // Default bezier curve
    const cx1 = sx + (sourcePos === Position.Left ? -curvature : sourcePos === Position.Right ? curvature : 0);
    const cy1 = sy + (sourcePos === Position.Top ? -curvature : sourcePos === Position.Bottom ? curvature : 0);
    const cx2 = tx + (targetPos === Position.Left ? -curvature : targetPos === Position.Right ? curvature : 0);
    const cy2 = ty + (targetPos === Position.Top ? -curvature : targetPos === Position.Bottom ? curvature : 0);
    
    path += ` C ${cx1},${cy1} ${cx2},${cy2} ${tx},${ty}`;
  }
  
  return path;
}


