import type { DiagramData } from "../types/diagram.types";

export const sampleDiagram: DiagramData = {
  schemaVersion: "1.0",
  id: "auth_flow_001",
  title: "User Authentication Flow",
  description: "End-to-end flow of user authentication using JWT",

  diagramType: "flowchart",

  layout: {
    direction: "LR",
    nodeSpacing: 80,
    rankSpacing: 120,
  },

  nodes: [
    {
      id: "start",
      type: "start",
      data: {
        label: "Start",
        description: "User initiates login",
        variant: "success",
      },
    },
    {
      id: "client",
      type: "process",
      data: {
        label: "Login Form",
        description: "User enters email and password",
        variant: "default",
      },
    },
    {
      id: "api",
      type: "service",
      data: {
        label: "Auth API",
        description: "Receives and validates login request",
        technology: "Node.js / Express",
        group: "Backend",
        variant: "primary",
      },
    },
    {
      id: "database",
      type: "database",
      data: {
        label: "User Database",
        description: "Stores user credentials and account data",
        technology: "MongoDB",
        group: "Storage",
        variant: "default",
      },
    },
    {
      id: "decision",
      type: "decision",
      data: {
        label: "Valid Credentials?",
        description: "Checks the submitted credentials",
        variant: "warning",
      },
    },
    {
      id: "token",
      type: "process",
      data: {
        label: "Generate JWT",
        description: "Creates a signed access token",
        variant: "success",
      },
    },
    {
      id: "success",
      type: "end",
      data: {
        label: "Login Successful",
        description: "Return token to the client",
        variant: "success",
      },
    },
    {
      id: "failure",
      type: "end",
      data: {
        label: "Authentication Failed",
        description: "Return HTTP 401 Unauthorized",
        variant: "danger",
      },
    },
  ],

  edges: [
    {
      id: "e1",
      source: "start",
      target: "client",
      label: "Begin",
      type: "smoothstep",
      arrow: true,
    },
    {
      id: "e2",
      source: "client",
      target: "api",
      label: "POST /login",
      type: "smoothstep",
      arrow: true,
    },
    {
      id: "e3",
      source: "api",
      target: "database",
      label: "Find user",
      type: "smoothstep",
      arrow: true,
    },
    {
      id: "e4",
      source: "database",
      target: "decision",
      label: "User record",
      type: "smoothstep",
      arrow: true,
    },
    {
      id: "e5",
      source: "decision",
      target: "token",
      label: "Yes",
      type: "smoothstep",
      arrow: true,
    },
    {
      id: "e6",
      source: "token",
      target: "success",
      label: "Return JWT",
      type: "smoothstep",
      arrow: true,
    },
    {
      id: "e7",
      source: "decision",
      target: "failure",
      label: "No",
      type: "smoothstep",
      arrow: true,
    },
  ],

  viewport: {
    x: 0,
    y: 0,
    zoom: 0.85,
  },
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api/v1").replace(
  /\/$/,
  "",
);

export class DiagramApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "DiagramApiError";
  }
}

async function getErrorMessage(response: Response): Promise<string> {
  const body = await response.text();
  if (!body) return `Request failed (${response.status}).`;

  try {
    const payload = JSON.parse(body) as { message?: string };
    return payload.message || `Request failed (${response.status}).`;
  } catch {
    return body.slice(0, 300);
  }
}

export async function generateDiagram(prompt: string): Promise<DiagramData> {
  const response = await fetch(`${API_BASE_URL}/diagrams/generate`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new DiagramApiError(await getErrorMessage(response), response.status);
  }

  const payload = (await response.json()) as {
    success?: boolean;
    diagram?: DiagramData;
  };

  if (!payload.diagram) {
    throw new DiagramApiError("The server did not return a diagram.");
  }

  return payload.diagram;
}

export async function getSampleDiagram(): Promise<DiagramData> {
  return Promise.resolve(sampleDiagram);
}
