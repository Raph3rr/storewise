import { Router } from "express";
import {
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect); // every product route requires login

router.get("/", getProducts);
router.post("/", (req, res) =>
  res.status(405).json({
    success: false,
    message: "Products must be created through a purchase so inventory is tracked.",
  })
);
router.get("/:id", getProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
