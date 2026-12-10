import { ZoomIn, ZoomOut, Maximize, RotateCcw } from "lucide-react";

import { useReactFlow } from "@xyflow/react";

export default function DiagramToolbar({ onReset }: { onReset: () => void }) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  return (
    <div className="diagram-toolbar" role="group" aria-label="Canvas controls">
      <button type="button" onClick={() => zoomIn()} aria-label="Zoom in" data-tooltip="Zoom in">
        <ZoomIn size={17} aria-hidden="true" />
      </button>

      <button type="button" onClick={() => zoomOut()} aria-label="Zoom out" data-tooltip="Zoom out">
        <ZoomOut size={17} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() =>
          fitView({
            padding: 0.2,
            duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 400,
          })
        }
        aria-label="Fit diagram"
        data-tooltip="Fit diagram"
      >
        <Maximize size={17} aria-hidden="true" />
      </button>

      <div className="toolbar-divider" aria-hidden="true" />

      <button type="button" onClick={onReset} aria-label="Reset layout" data-tooltip="Reset layout">
        <RotateCcw size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
