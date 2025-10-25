import { Position, internalsSymbol } from 'reactflow';
import type { Edge, Node } from 'reactflow';

/**
 * Get the position (top, right, bottom, left) where an edge should connect to a node
 */
function getEdgePosition(node: Node, intersectionPoint: { x: number; y: number }) {
  const n = { ...node.position, ...node };
  const nx = Math.round(n.x);
  const ny = Math.round(n.y);
  const px = Math.round(intersectionPoint.x);
  const py = Math.round(intersectionPoint.y);

  const width = node.width ?? 200;
  const height = node.height ?? 80;

  // Calculate which side of the node the edge should connect to
  const distanceTop = Math.abs(py - ny);
  const distanceBottom = Math.abs(py - (ny + height));
  const distanceLeft = Math.abs(px - nx);
  const distanceRight = Math.abs(px - (nx + width));

  const minDistance = Math.min(distanceTop, distanceBottom, distanceLeft, distanceRight);

  if (minDistance === distanceTop) return Position.Top;
  if (minDistance === distanceBottom) return Position.Bottom;
  if (minDistance === distanceLeft) return Position.Left;
  return Position.Right;
}

/**
 * Get the intersection point between the edge and the node boundary
 */
function getNodeIntersection(node: Node, targetNode: Node) {
  const width = node.width ?? 160;
  const height = node.height ?? 50;
  
  const targetWidth = targetNode.width ?? 160;
  const targetHeight = targetNode.height ?? 50;

  const w = width / 2;
  const h = height / 2;

  const x2 = node.position.x + w;
  const y2 = node.position.y + h;
  const x1 = targetNode.position.x + targetWidth / 2;
  const y1 = targetNode.position.y + targetHeight / 2;

  const xx1 = (x1 - x2) / (2 * w) - (y1 - y2) / (2 * h);
  const yy1 = (x1 - x2) / (2 * w) + (y1 - y2) / (2 * h);
  const a = 1 / (Math.abs(xx1) + Math.abs(yy1));
  const xx3 = a * xx1;
  const yy3 = a * yy1;
  const x = w * (xx3 + yy3) + x2;
  const y = h * (-xx3 + yy3) + y2;

  return { x, y };
}

/**
 * Calculate floating edge parameters
 */
export function getFloatingEdgeParams(source: Node, target: Node) {
  const sourceIntersection = getNodeIntersection(source, target);
  const targetIntersection = getNodeIntersection(target, source);

  const sourcePos = getEdgePosition(source, sourceIntersection);
  const targetPos = getEdgePosition(target, targetIntersection);

  return {
    sx: sourceIntersection.x,
    sy: sourceIntersection.y,
    tx: targetIntersection.x,
    ty: targetIntersection.y,
    sourcePos,
    targetPos,
  };
}

/**
 * Get edge parameters for a given edge
 */
export function getEdgeParams(source: Node, target: Node) {
  return getFloatingEdgeParams(source, target);
}

