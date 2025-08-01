import express from "express";
import { authController } from "../../controller/index.js";
const router = express.Router();
router.get("/init", authController.init);
router.post("/login", authController.login);
router.post("/register", authController.register);
router.get("/users", authController.listUsers); // Add this route to list users

export { router as authRouter };
