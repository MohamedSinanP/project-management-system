import { Router } from "express";

import * as AuthController from "./auth.controller";
import { authenticate } from "../../middlewares/auth";

const router = Router();

router.post("/register", AuthController.register);

router.post("/login", AuthController.login);


router.post("/refresh-token", AuthController.refreshToken);


router.use(authenticate);

router.get("/users", AuthController.getAllUsers);
router.post("/logout", AuthController.logout);

export default router;