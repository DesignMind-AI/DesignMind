import { useCallback, useEffect, useState } from "react";

import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  useViewportStore,
  type Node,
  type Edge,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import CustomNode from "./CustomNode";
import DiagramToolbar from "./DiagramToolbar";
import DiagramControls from "./DiagramControls";

import { convertDiagramNodes, convertDiagramEdges } from "../../utils/diagramConverter";
import { getLayoutedElements } from "../../utils/layoutEngine";

import type { DiagramData } from "../../types/diagram.types";

const nodeTypes = {
  custom: CustomNode,
};

function CanvasBackground() {
  const zoom = useViewportStore((state) => state.transform[2]);

  return (
    <Background
      variant={BackgroundVariant.Dots}
      gap={zoom < 0.6 ? 48 : 24}
      size={Math.min(1.8, 2 / zoom)}
      color="var(--studio-grid)"
    />
  );
}

function CanvasContent({
  diagram,
  onSelectNode,
}: {
  diagram: DiagramData;
  onSelectNode: (node: Node | null) => void;
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [loading, setLoading] = useState(true);

  const { fitView } = useReactFlow();

  const arrangeDiagram = useCallback(async () => {
    setLoading(true);

    try {
      const convertedNodes = convertDiagramNodes(diagram);
      const convertedEdges = convertDiagramEdges(diagram);

      const result = await getLayoutedElements(convertedNodes, convertedEdges, diagram);

      setNodes(result.nodes);
      setEdges(result.edges);

      requestAnimationFrame(() => {
        fitView({
          padding: 0.2,
          duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500,
        });
      });
    } catch (error) {
      console.error("Diagram layout failed:", error);
    } finally {
      setLoading(false);
    }
  }, [diagram, setNodes, setEdges, fitView]);

  useEffect(() => {
    arrangeDiagram();
  }, [arrangeDiagram]);

  return (
    <div className="canvas-wrapper">
      <div className="canvas-topbar">
        <div>
          <span className="canvas-breadcrumb">{diagram.diagramType}</span>
          <h2 id="studio-diagram-title">{diagram.title}</h2>
          <p>{diagram.description}</p>
        </div>

        <DiagramControls onRelayout={arrangeDiagram} />
      </div>

      <div className="canvas-area">
        {loading ? (
          <div className="canvas-loading" role="status">
            <div className="canvas-spinner" />
            <span>Arranging your diagram...</span>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={(_, node) => onSelectNode(node)}
            onPaneClick={() => onSelectNode(null)}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.2}
            maxZoom={2}
            defaultViewport={{
              x: diagram.viewport?.x ?? 0,
              y: diagram.viewport?.y ?? 0,
              zoom: diagram.viewport?.zoom ?? 0.85,
            }}
            proOptions={{ hideAttribution: true }}
          >
            <CanvasBackground />

            <MiniMap
              pannable
              zoomable
              nodeStrokeWidth={2}
              nodeColor="var(--studio-map-node)"
              nodeStrokeColor="var(--studio-map-line)"
              maskColor="var(--studio-map-mask)"
              maskStrokeColor="var(--accent)"
              maskStrokeWidth={2}
              ariaLabel="Diagram overview"
              className="diagram-minimap"
            />

            <div className="canvas-floating-toolbar">
              <DiagramToolbar onReset={arrangeDiagram} />
            </div>
          </ReactFlow>
        )}
      </div>
      <div className="canvas-status dm-mono">
        <span>{diagram.nodes.length} nodes</span>
        <span>{diagram.edges.length} connections</span>
      </div>
    </div>
  );
}

export default function DiagramCanvas(props: {
  diagram: DiagramData;
  onSelectNode: (node: Node | null) => void;
}) {
  return (
    <ReactFlowProvider>
      <CanvasContent {...props} />
    </ReactFlowProvider>
  );
}
