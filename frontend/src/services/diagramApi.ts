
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
    { id: "e1", source: "start", target: "client", label: "Begin", type: "smoothstep", arrow: true },
    { id: "e2", source: "client", target: "api", label: "POST /login", type: "smoothstep", arrow: true },
    { id: "e3", source: "api", target: "database", label: "Find user", type: "smoothstep", arrow: true },
    { id: "e4", source: "database", target: "decision", label: "User record", type: "smoothstep", arrow: true },
    { id: "e5", source: "decision", target: "token", label: "Yes", type: "smoothstep", arrow: true },
    { id: "e6", source: "token", target: "success", label: "Return JWT", type: "smoothstep", arrow: true },
    { id: "e7", source: "decision", target: "failure", label: "No", type: "smoothstep", arrow: true },
  ],

  viewport: {
    x: 0,
    y: 0,
    zoom: 0.85,
  },
};

export async function getSampleDiagram(): Promise<DiagramData> {
  return Promise.resolve(sampleDiagram);
}
