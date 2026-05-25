import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import searchRouter from "./search";
import trendingRouter from "./trending";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(searchRouter);
router.use(trendingRouter);

export default router;
