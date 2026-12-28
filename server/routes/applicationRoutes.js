import express from "express";
import {
  applyToDrive,
  getMyApplications,
  getDriveApplicants,
  updateApplicationStage,
  acceptOffer,
} from "../controllers/applicationController.js";
import {
  protect,
  authorize,
  requireVerified,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/:driveId",
  protect,
  authorize("student"),
  requireVerified,
  applyToDrive
);
router.get("/my", protect, authorize("student"), getMyApplications);
router.patch("/:id/accept-offer", protect, authorize("student"), acceptOffer);

router.get(
  "/drive/:driveId",
  protect,
  authorize("recruiter", "admin"),
  getDriveApplicants
);
router.patch(
  "/:id/stage",
  protect,
  authorize("recruiter", "admin"),
  updateApplicationStage
);

export default router;