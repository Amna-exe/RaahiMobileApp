import { createApp } from "./app";
import { logger } from "./lib/logger";
import { createModel } from "./tutor/model";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

function wholeNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  const value = raw ? Number(raw) : fallback;
  if (!Number.isInteger(value) || value < 0) throw new Error(`Invalid ${name} value: "${raw}"`);
  return value;
}

// Off unless someone switches it on, which should follow a review of passages.json.
const tutorOn = process.env["TUTOR_ENABLED"] === "true" && Boolean(process.env["ANTHROPIC_API_KEY"]);
logger.info({ tutorOn }, "Tutor");

const app = createApp({
  askModel: tutorOn ? createModel(process.env["TUTOR_MODEL"] ?? "claude-opus-5-6") : null,
  limits: {
    perMinute: wholeNumber("TUTOR_PER_MINUTE", 8),
    perDay: wholeNumber("TUTOR_PER_DAY", 40),
    totalPerDay: wholeNumber("TUTOR_TOTAL_PER_DAY", 500),
  },
  allowedOrigins: (process.env["ALLOWED_ORIGINS"] ?? "").split(",").map((origin) => origin.trim()).filter(Boolean),
  trustedProxies: wholeNumber("TRUSTED_PROXIES", 0),
});

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
