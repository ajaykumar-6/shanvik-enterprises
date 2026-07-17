import express from "express";
import {
  loginAdmin,
  registerAdmin,
  getAdminProfile,
  getSetupStatus,
  logoutAdmin,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.post("/logout", logoutAdmin);
router.get("/profile", protect, getAdminProfile);
router.get("/setup-status", getSetupStatus);

export default router;
