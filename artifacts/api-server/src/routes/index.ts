import { Router, type IRouter } from "express";
import type { Limits } from "../middlewares/rateLimit";
import type { AskModel } from "../tutor/model";
import healthRouter from "./health";
import { tutorRouter } from "./tutor";

export function createRouter(askModel: AskModel | null, limits: Limits): IRouter {
  const router: IRouter = Router();
  router.use(healthRouter);
  router.use(tutorRouter(askModel, limits));
  return router;
}
