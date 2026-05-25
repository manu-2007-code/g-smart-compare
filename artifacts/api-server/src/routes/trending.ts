import { Router, type IRouter } from "express";
import { getTrending } from "../controllers/trendingController";

const router: IRouter = Router();

router.get("/trending", (req, res, next) => {
  getTrending(req, res).catch(next);
});

export default router;
