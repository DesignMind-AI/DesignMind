import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { validateBody } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/async-handler.js";
import { diagramGenerationLimiter } from "../middlewares/rate-limiters.js";
import { generateDiagramSchema } from "../validators/diagram.validators.js";
import * as DiagramController from "../controllers/diagram.controller.js";

const router = Router();

router.post(
  "/generate",
  authenticate,
  diagramGenerationLimiter,
  validateBody(generateDiagramSchema),
  asyncHandler(DiagramController.generateDiagram),
);

export default router;
