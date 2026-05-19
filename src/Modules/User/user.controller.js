import { Router } from "express";
import * as userService from "./user.service.js";
import authMiddleware from "./../../Middlewares/authMiddleware.js";

const router = Router();

router.post("/signup", userService.signup);
router.post("/login", userService.login);
router.patch("/update/:userId", userService.updateUser);
router.delete("/delete/:userId", userService.deleteUser);
router.get("/getUser", authMiddleware, userService.getUser);

export default router;
