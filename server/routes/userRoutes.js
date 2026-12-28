import express from "express";
import {
  getSuggestedPeers,
  getUserProfile,
  updateMyProfile,
  toggleConnection,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/peers", getSuggestedPeers);
router.put("/profile", updateMyProfile);
router.get("/:id", getUserProfile);
router.post("/:id/connect", toggleConnection);

export default router;