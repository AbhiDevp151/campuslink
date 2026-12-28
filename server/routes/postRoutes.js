import express from "express";
import {
  createPost,
  getFeedPosts,
  toggleLike,
  toggleBookmark,
  addComment,
  deletePost,
} from "../controllers/postController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getFeedPosts);
router.post("/", createPost);
router.patch("/:id/like", toggleLike);
router.patch("/:id/bookmark", toggleBookmark);
router.post("/:id/comments", addComment);
router.delete("/:id", deletePost);

export default router;