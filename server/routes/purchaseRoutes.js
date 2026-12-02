import { Router } from "express";
import { createPurchase, getPurchases, getPurchase } from "../controllers/purchaseController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", getPurchases);
router.post("/", createPurchase);
router.get("/:id", getPurchase);

export default router;
