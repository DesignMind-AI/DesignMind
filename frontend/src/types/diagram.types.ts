
export type DiagramNodeType =
  | "start"
  | "process"
  | "service"
  | "database"
  | "decision"
  | "end";

export interface DiagramNodeData {
  label: string;
  description?: string;
  variant?: "default" | "success" | "primary" | "warning" | "danger";
  technology?: string;
  group?: string;
}

export interface DiagramNode {
  id: string;
  type: DiagramNodeType;
  position?: {
    x: number;
    y: number;
  };
  data: DiagramNodeData;
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: string;
  arrow?: boolean;
}

export interface DiagramData {
  schemaVersion: string;
  id: string;
  title: string;
  description: string;
  diagramType: string;
  layout: {
    direction: "LR" | "RL" | "TB" | "BT";
    nodeSpacing: number;
    rankSpacing: number;
  };
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
}

