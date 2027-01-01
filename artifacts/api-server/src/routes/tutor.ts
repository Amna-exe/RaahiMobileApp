import { Router, type IRouter } from "express";
import { AskTutorBody } from "@workspace/api-zod";
import { rateLimit, type Limits } from "../middlewares/rateLimit";
import type { AskModel } from "../tutor/model";
import { answerQuestion, UnknownQuestion } from "../tutor/tutor";

export function tutorRouter(askModel: AskModel | null, limits: Limits): IRouter {
  const router: IRouter = Router();
  router.post("/tutor", rateLimit(limits), async (req, res) => {
    const request = AskTutorBody.strict().safeParse(req.body);
    if (!request.success) {
      res.status(400).json({ error: "The question could not be read." });
      return;
    }
    if (!askModel) {
      res.status(503).json({ error: "The tutor is not available." });
      return;
    }
    try {
      res.json(await answerQuestion(request.data, askModel));
    } catch (error) {
      if (error instanceof UnknownQuestion) {
        res.status(400).json({ error: "The question could not be read." });
        return;
      }
      // The reason is logged, without the learner's words. The phone only learns that it failed.
      const { name, message } = error instanceof Error ? error : new Error("unknown");
      req.log.warn({ name, reason: message.slice(0, 200) }, "Tutor could not answer");
      res.status(503).json({ error: "The tutor is not available." });
    }
  });
  return router;
}
