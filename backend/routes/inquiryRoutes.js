import express from "express";
import { createInquiry, getInquiries } from "../controllers/inquiryController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.route("/")
  .post(createInquiry)
  .get(protect, getInquiries);

export default router;
