import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quranRouter from "./quran";
import realignRouter from "./realign";

const router: IRouter = Router();

router.use(healthRouter);
router.use(quranRouter);
router.use(realignRouter);

export default router;
