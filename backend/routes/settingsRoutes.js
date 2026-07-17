import express from "express";
import { getSettings, updateSettings } from "../controllers/settingsController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.route("/")
  .get(getSettings)
  .put(protect, updateSettings)
  .post(protect, updateSettings);

export default router;
