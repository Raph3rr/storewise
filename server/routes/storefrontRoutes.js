import { Router } from "express";
import {
  getStorefront,
  getStorefrontAccess,
  toggleStorefront,
} from "../controllers/storefrontController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

// Owner-only management endpoints. Keep these before the public /:slug route.
router.get("/manage/access", protect, getStorefrontAccess);
router.put("/manage/toggle", protect, toggleStorefront);

// Public visitor endpoint; controller enforces Premium + storefront ON.
router.get("/:slug", getStorefront);

export default router;
