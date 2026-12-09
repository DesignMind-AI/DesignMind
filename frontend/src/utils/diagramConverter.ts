
import type { Edge, Node } from "@xyflow/react";
import { MarkerType } from "@xyflow/react";
import type { DiagramData, DiagramNodeData } from "../types/diagram.types";

export interface CustomNodeData extends DiagramNodeData {
  [key: string]: unknown;
}

export function convertDiagramNodes(
  diagram: DiagramData
): Node<CustomNodeData>[] {
  return diagram.nodes.map((node) => ({
    id: node.id,
    type: "custom",
    position: node.position ?? { x: 0, y: 0 },
    data: { ...node.data, originalType: node.type },
  }));
}

export function convertDiagramEdges(
  diagram: DiagramData
): Edge[] {
  const nodeIds = new Set(diagram.nodes.map((node) => node.id));

  return diagram.edges
    .filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target))
    .map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      type: edge.type === "smoothstep" ? "smoothstep" : "default",
      animated: false,
      markerEnd: edge.arrow
        ? {
            type: MarkerType.ArrowClosed,
            width: 18,
            height: 18,
          }
        : undefined,
      style: {
        stroke: "#8993ad",
        strokeWidth: 1.8,
      },
      labelStyle: {
        fill: "#64748b",
        fontSize: 11,
        fontWeight: 600,
      },
      labelBgStyle: {
        fill: "#ffffff",
        fillOpacity: 0.95,
      },
    }));
}
