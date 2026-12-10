import { Router, type IRouter } from "express";
import healthRouter from "./health";
import realignRouter from "./realign";

const router: IRouter = Router();

router.use(healthRouter);
router.use(realignRouter);

export default router;
