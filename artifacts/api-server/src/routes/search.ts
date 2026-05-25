import { Router, type IRouter } from "express";
import { search } from "../controllers/searchController";

const router: IRouter = Router();

router.get("/search", (req, res, next) => {
  search(req, res).catch(next);
});

export default router;
