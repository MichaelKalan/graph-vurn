import React from 'react';
import type { Node } from '../../../backend/src/graph/types';
import { hasHighSeverityVulnerability } from './nodeStyles';

/**
 * Render the label content for a node
 */
export function renderNodeLabel(node: Node): React.ReactNode {
  return (
    <div className="node-label">
      <div className="node-name">{node.name}</div>
      
      {node.publicExposed && (
        <div className="node-badge public-badge">Public</div>
      )}
      
      {node.vulnerabilities && node.vulnerabilities.length > 0 && (
        <div className="node-badge vuln-badge">
          {node.vulnerabilities.length} vuln
          {hasHighSeverityVulnerability(node) && ' ⚠️'}
        </div>
      )}
      
      {(node.kind === 'rds' || node.kind === 'sqs') && (
        <div className="node-badge sink-badge">{node.kind.toUpperCase()}</div>
      )}
    </div>
  );
}

