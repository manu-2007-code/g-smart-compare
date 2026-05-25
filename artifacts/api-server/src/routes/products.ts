import { Router, type IRouter } from "express";
import { listProducts, getProduct } from "../controllers/productsController";

const router: IRouter = Router();

router.get("/products", (req, res, next) => {
  listProducts(req, res).catch(next);
});

router.get("/products/:id", (req, res, next) => {
  getProduct(req, res).catch(next);
});

export default router;
