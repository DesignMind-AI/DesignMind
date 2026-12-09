
import {
  Handle,
  Position,
  type NodeProps,
} from "@xyflow/react";

import {
  Play,
  Square,
  Server,
  Database,
  GitBranch,
  Layers,
} from "lucide-react";

import type { CustomNodeData } from "../../utils/diagramConverter";

const icons = {
  start: Play,
  process: Layers,
  service: Server,
  database: Database,
  decision: GitBranch,
  end: Square,
};

export default function CustomNode({ data, selected }: NodeProps) {
  const nodeData = data as CustomNodeData;

  const originalType = String(nodeData.originalType ?? "process") as keyof typeof icons;
  const Icon = icons[originalType] ?? Layers;

  const variant = nodeData.variant ?? "default";

  return (
    <div className={`custom-node node-${variant} ${selected ? "node-selected" : ""}`}>
      <Handle type="target" position={Position.Left} />

      <div className="custom-node-header">
        <div className="custom-node-icon">
          <Icon size={17} />
        </div>

        <span>{originalType.toUpperCase()}</span>
      </div>

      <div className="custom-node-content">
        <strong>{nodeData.label}</strong>

        {nodeData.description && (
          <p>{nodeData.description}</p>
        )}

        {nodeData.technology && (
          <div className="node-technology">
            {nodeData.technology}
          </div>
        )}
      </div>

      {nodeData.group && (
        <div className="node-group">{nodeData.group}</div>
      )}

      <Handle type="source" position={Position.Right} />
    </div>
  );
}
