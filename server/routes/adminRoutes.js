import express from "express";
import {
  getPendingVerifications,
  updateVerificationStatus,
  verifyAllPending,
  getDashboardAnalytics,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/verifications", getPendingVerifications);
router.patch("/verifications/bulk-verify", verifyAllPending);
router.patch("/verifications/:id", updateVerificationStatus);
router.get("/analytics", getDashboardAnalytics);

export default router;