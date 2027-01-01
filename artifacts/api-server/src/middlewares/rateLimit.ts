import type { RequestHandler } from "express";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** Counts requests in fixed windows. Counts are kept in memory, so they are per server and reset on restart. */
class Window {
  private counts = new Map<string, number>();
  private endsAt = 0;
  constructor(private length: number, private limit: number) {}

  /** Seconds to wait, or 0 when allowed. */
  check(key: string, now: number): number {
    if (now >= this.endsAt) {
      this.counts.clear();
      this.endsAt = now + this.length;
    }
    return (this.counts.get(key) ?? 0) >= this.limit ? Math.ceil((this.endsAt - now) / 1000) : 0;
  }
  add(key: string) {
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
  }
}

export interface Limits {
  perMinute: number;
  perDay: number;
  /** All learners together. This caps the AI bill. */
  totalPerDay: number;
}

export function rateLimit(limits: Limits, now: () => number = Date.now): RequestHandler {
  const minute = new Window(MINUTE, limits.perMinute);
  const day = new Window(DAY, limits.perDay);
  const total = new Window(DAY, limits.totalPerDay);
  return (req, res, next) => {
    const key = req.ip ?? "unknown";
    const time = now();
    const wait = Math.max(minute.check(key, time), day.check(key, time), total.check("all", time));
    if (wait > 0) {
      res.set("Retry-After", String(wait)).status(429).json({ error: "Too many questions. Try again later." });
      return;
    }
    minute.add(key);
    day.add(key);
    total.add("all");
    next();
  };
}
