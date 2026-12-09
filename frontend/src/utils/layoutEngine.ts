
import ELK from "elkjs/lib/elk.bundled.js";
import type { Edge, Node } from "@xyflow/react";
import type { DiagramData } from "../types/diagram.types";

const elk = new ELK();

export async function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  diagram: DiagramData
): Promise<{ nodes: Node[]; edges: Edge[] }> {
  const direction = diagram.layout.direction;

  const graph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": direction,
      "elk.spacing.nodeNode": String(diagram.layout.nodeSpacing),
      "elk.layered.spacing.nodeNodeBetweenLayers": String(
        diagram.layout.rankSpacing
      ),
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
      "elk.edgeRouting": "ORTHOGONAL",
    },
    children: nodes.map((node) => ({
      id: node.id,
      width: 190,
      height: 95,
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      sources: [edge.source],
      targets: [edge.target],
    })),
  };

  const layout = await elk.layout(graph);

  const positionedNodes = nodes.map((node) => {
    const layoutNode = layout.children?.find(
      (child) => child.id === node.id
    );

    return {
      ...node,
      position: {
        x: layoutNode?.x ?? 0,
        y: layoutNode?.y ?? 0,
      },
    };
  });

  return {
    nodes: positionedNodes,
    edges,
  };
}
