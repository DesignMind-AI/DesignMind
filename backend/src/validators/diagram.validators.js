import { z } from "zod";

const finiteNumber = z.number().finite();

export const diagramSchema = z.object({
  schemaVersion: z.string().min(1),
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  diagramType: z.string().min(1),
  layout: z.object({
    direction: z.string().min(1),
    nodeSpacing: finiteNumber,
    rankSpacing: finiteNumber,
  }),
  nodes: z.array(
    z.object({
      id: z.string().trim().min(1),
      type: z.string().trim().min(1),
      position: z
        .object({
          x: finiteNumber,
          y: finiteNumber,
        })
        .optional(),
      data: z.object({
        label: z.string().trim().min(1),
        description: z.string().optional(),
        variant: z.string().optional(),
      }),
    }),
  ),
  edges: z.array(
    z.object({
      id: z.string().trim().min(1),
      source: z.string().trim().min(1),
      target: z.string().trim().min(1),
      label: z.string().optional(),
      type: z.string().trim().min(1),
      arrow: z.boolean(),
    }),
  ),
  viewport: z
    .object({
      x: finiteNumber,
      y: finiteNumber,
      zoom: finiteNumber.positive(),
    })
    .optional(),
});

export const generateDiagramSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "Prompt is required.")
    .max(4000, "Prompt must be 4000 characters or fewer."),
});

export function validateDiagramGraph(
  diagram,
  { requireNoPositions = false } = {},
) {
  const nodeIds = new Set();
  for (const node of diagram.nodes) {
    if (nodeIds.has(node.id)) {
      throw new Error(`Duplicate node id: ${node.id}`);
    }
    nodeIds.add(node.id);
    if (requireNoPositions && node.position !== undefined) {
      throw new Error(
        `Generated node "${node.id}" must not contain a position.`,
      );
    }
  }

  const edgeIds = new Set();
  for (const edge of diagram.edges) {
    if (edgeIds.has(edge.id)) {
      throw new Error(`Duplicate edge id: ${edge.id}`);
    }
    edgeIds.add(edge.id);

    if (!nodeIds.has(edge.source)) {
      throw new Error(
        `Edge "${edge.id}" references unknown source node "${edge.source}".`,
      );
    }
    if (!nodeIds.has(edge.target)) {
      throw new Error(
        `Edge "${edge.id}" references unknown target node "${edge.target}".`,
      );
    }
  }
}
