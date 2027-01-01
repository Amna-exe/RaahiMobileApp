import express, { type ErrorRequestHandler, type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { createRouter } from "./routes";
import type { Limits } from "./middlewares/rateLimit";
import type { AskModel } from "./tutor/model";
import { logger } from "./lib/logger";

export interface AppOptions {
  /** Null while the tutor is switched off. */
  askModel: AskModel | null;
  limits: Limits;
  /** Websites that may call the API from a browser. The phone app does not need this. */
  allowedOrigins: string[];
  /** How many proxies stand in front of the server, so that rate limits see the real address. */
  trustedProxies: number;
}

// Errors say nothing about the inside of the server.
const handleError: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const status =
    typeof error?.status === "number" &&
    error.status >= 400 &&
    error.status < 500
      ? error.status
      : 500;
  if (status === 500) req.log.error({ name: error?.name }, "Request failed");
  res
    .status(status)
    .json({
      error:
        status === 500
          ? "Something went wrong."
          : "The request could not be read.",
    });
};

export function createApp(options: AppOptions): Express {
  const app: Express = express();
  app.disable("x-powered-by");
  app.set("trust proxy", options.trustedProxies);

  app.use(
    pinoHttp({
      logger,
      serializers: {
        req(req) {
          return {
            id: req.id,
            method: req.method,
            url: req.url?.split("?")[0],
          };
        },
        res(res) {
          return {
            statusCode: res.statusCode,
          };
        },
      },
    }),
  );
  app.use(cors({ origin: options.allowedOrigins }));
  app.use(express.json({ limit: "32kb" }));

  app.use("/api", createRouter(options.askModel, options.limits));
  app.use(handleError);
  return app;
}
