import { Diagram } from "../models/diagram.model.js";
import { requestDiagram } from "./llm.service.js";
import {
  parseLlmDiagram,
  normalizeDiagram,
  removeNodePositions,
} from "../utils/llm-response.js";
import {
  diagramSchema,
  validateDiagramGraph,
} from "../validators/diagram.validators.js";
import { AppError } from "../utils/app-error.js";

export async function generateDiagram(ownerId, prompt) {
  const rawResponse = await requestDiagram(prompt);

  let diagram;
  try {
    diagram = removeNodePositions(
      normalizeDiagram(parseLlmDiagram(rawResponse)),
    );
  } catch (error) {
    throw new AppError(
      error.message || "The LLM returned unusable output.",
      502,
    );
  }

  const parsed = diagramSchema.safeParse(diagram);
  if (!parsed.success) {
    throw new AppError(
      "The LLM returned a diagram with an invalid structure.",
      422,
      parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  try {
    validateDiagramGraph(parsed.data, { requireNoPositions: true });
  } catch (error) {
    throw new AppError(error.message, 422);
  }

  const document = await Diagram.create({
    owner: ownerId,
    diagram: parsed.data,
  });

  return {
    documentId: document.id,
    diagram: parsed.data,
  };
}
