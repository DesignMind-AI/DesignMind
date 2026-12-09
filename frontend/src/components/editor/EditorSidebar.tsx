
import { Info, Layers, Code2, Database } from "lucide-react";
import type { Node } from "@xyflow/react";

export default function EditorSidebar({
  selectedNode,
}: {
  selectedNode: Node | null;
}) {
  if (!selectedNode) {
    return (
      <aside className="editor-sidebar">
        <div className="sidebar-empty">
          <Layers size={30} />
          <h3>Diagram properties</h3>
          <p>Select a node on the canvas to view its details.</p>
        </div>
      </aside>
    );
  }

  const data = selectedNode.data as Record<string, unknown>;

  return (
    <aside className="editor-sidebar">
      <div className="sidebar-heading">
        <Info size={18} />
        <h3>Node properties</h3>
      </div>

      <div className="sidebar-property">
        <label>Node name</label>
        <strong>{String(data.label ?? "")}</strong>
      </div>

      <div className="sidebar-property">
        <label>Node ID</label>
        <span>{selectedNode.id}</span>
      </div>

      <div className="sidebar-property">
        <label>Node type</label>
        <span>{String(data.originalType ?? "process")}</span>
      </div>

      <div className="sidebar-property">
        <label>Description</label>
        <p>{String(data.description ?? "No description available.")}</p>
      </div>

      {Boolean(data.technology) && (
        <div className="sidebar-property">
          <label><Code2 size={13} /> Technology</label>
          <strong>{String(data.technology)}</strong>
        </div>
      )}

      {Boolean(data.group) && (
        <div className="sidebar-property">
          <label><Database size={13} /> Group</label>
          <strong>{String(data.group)}</strong>
        </div>
        
      )}

      <div className="sidebar-property">
        <label>Variant</label>
        <span className={`variant-tag ${String(data.variant ?? "default")}`}>
          {String(data.variant ?? "default")}
        </span>
      </div>
    </aside>
  );
}
