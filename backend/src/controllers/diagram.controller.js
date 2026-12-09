import * as DiagramService from "../services/diagram.service.js";

export async function generateDiagram(req, res) {
  const result = await DiagramService.generateDiagram(
    req.user.id,
    req.body.prompt,
  );
  res.status(201).json({
    success: true,
    documentId: result.documentId,
    diagram: result.diagram,
  });
}
