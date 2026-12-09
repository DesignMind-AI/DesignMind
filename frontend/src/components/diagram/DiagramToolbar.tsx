
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  RotateCcw,
} from "lucide-react";

import { useReactFlow } from "@xyflow/react";

export default function DiagramToolbar({
  onReset,
}: {
  onReset: () => void;
}) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  return (
    <div className="diagram-toolbar">
      <button onClick={() => zoomIn()} title="Zoom in">
        <ZoomIn size={17} />
      </button>

      <button onClick={() => zoomOut()} title="Zoom out">
        <ZoomOut size={17} />
      </button>

      <button onClick={() => fitView({ padding: 0.2, duration: 400 })} title="Fit diagram">
        <Maximize size={17} />
      </button>

      <div className="toolbar-divider" />

      <button onClick={onReset} title="Reset layout">
        <RotateCcw size={17} />
      </button>
    </div>
  );
}
