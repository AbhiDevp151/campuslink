import express from "express";
import {
  createDrive,
  getAllDrives,
  getDriveById,
  getRecruiterDrives,
  updateDriveStatus,
} from "../controllers/driveController.js";
import {
  protect,
  authorize,
  requireVerified,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllDrives);
router.get(
  "/recruiter/my-drives",
  protect,
  authorize("recruiter"),
  getRecruiterDrives
);
router.get("/:id", getDriveById);

router.post(
  "/",
  protect,
  authorize("recruiter"),
  requireVerified,
  createDrive
);
router.patch(
  "/:id/status",
  protect,
  authorize("recruiter"),
  requireVerified,
  updateDriveStatus
);

export default router;