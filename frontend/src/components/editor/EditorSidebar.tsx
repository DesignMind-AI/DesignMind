import { Layers3, MousePointer2 } from "lucide-react";
import type { Node } from "@xyflow/react";

export default function EditorSidebar({ selectedNode }: { selectedNode: Node | null }) {
  const data = selectedNode?.data;
  const variant = String(data?.variant ?? "default");

  return (
    <aside className="editor-sidebar" aria-labelledby="studio-inspector-heading">
      <div className="sidebar-heading">
        <Layers3 size={17} aria-hidden="true" />
        <h2 id="studio-inspector-heading">Diagram properties</h2>
      </div>
      {selectedNode && data ? (
        <div className="sidebar-selection">
          <p className="dm-mono">Selected node</p>
          <h3>{String(data.label ?? "")}</h3>
          <dl className="sidebar-properties">
            <div>
              <dt>Node ID</dt>
              <dd>{selectedNode.id}</dd>
            </div>
            <div>
              <dt>Node type</dt>
              <dd>{String(data.originalType ?? "process")}</dd>
            </div>
            <div>
              <dt>Description</dt>
              <dd>{String(data.description ?? "No description available.")}</dd>
            </div>
            {Boolean(data.technology) && (
              <div>
                <dt>Technology</dt>
                <dd>{String(data.technology)}</dd>
              </div>
            )}
            {Boolean(data.group) && (
              <div>
                <dt>Group</dt>
                <dd>{String(data.group)}</dd>
              </div>
            )}
            <div>
              <dt>Variant</dt>
              <dd>
                <span className={`variant-tag ${variant}`}>{variant}</span>
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="sidebar-empty">
          <MousePointer2 size={18} aria-hidden="true" />
          <div>
            <h3>No node selected</h3>
            <p>Select a node on the canvas to inspect its details.</p>
          </div>
        </div>
      )}
    </aside>
  );
}
