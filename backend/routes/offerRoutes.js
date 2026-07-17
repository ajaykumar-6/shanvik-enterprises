import express from "express";
import {
  getOffers,
  getOfferById,
  createOffer,
  updateOffer,
  deleteOffer,
} from "../controllers/offerController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.route("/")
  .get(getOffers)
  .post(protect, createOffer);

router.route("/:id")
  .get(getOfferById)
  .put(protect, updateOffer)
  .delete(protect, deleteOffer);

export default router;
