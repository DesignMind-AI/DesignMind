import { Download, LayoutGrid } from "lucide-react";
import { useReactFlow } from "@xyflow/react";

export default function DiagramControls({ onRelayout }: { onRelayout: () => void }) {
  const { getNodes, getEdges } = useReactFlow();

  const exportJSON = () => {
    const data = {
      nodes: getNodes(),
      edges: getEdges(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "designmind-diagram.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="diagram-controls" role="group" aria-label="Diagram actions">
      <button type="button" onClick={onRelayout}>
        <LayoutGrid size={16} aria-hidden="true" />
        Auto layout
      </button>

      <button type="button" onClick={exportJSON}>
        <Download size={16} aria-hidden="true" />
        Export JSON
      </button>
    </div>
  );
}
