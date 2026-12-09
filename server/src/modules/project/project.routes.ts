import { Router } from "express";

import * as ProjectController from "./project.controller";
import { authenticate } from "../../middlewares/auth";

const router = Router();

// All project routes require authentication
router.use(authenticate);

router.post("/", ProjectController.createProject);

router.get("/", ProjectController.getMyProjects);

router.get("/:publicId", ProjectController.getProjectById);

router.patch("/:publicId", ProjectController.updateProject);

router.delete("/:publicId", ProjectController.deleteProject);

router.post(
  "/:publicId/updates",
  ProjectController.createProjectUpdate
);

router.get(
  "/:publicId/updates",
  ProjectController.getProjectUpdates
);

export default router;