import express, { Request, Response } from "express";
import * as logger from "./logger";
import { requestId } from "./middleware/requestId";
import { logRequest } from "./middleware/log";
import gamesRouter from "./routes/games";
import playersRouter from "./routes/players";
import sessionsRouter from "./routes/sessions";
import ratingsRouter from "./routes/ratings";
import tagsRouter from "./routes/tags";
import authRouter from "./routes/auth";
import meRouter from "./routes/me";
import tournamentsRouter from "./routes/tournaments";
import statsRouter from "./routes/stats";
import { isEnabled } from "./lib/featureFlags";
import { register as registerSessionListeners } from "./listeners/logSessions";
import { requireAuth, requireAdmin } from "./middleware/auth";

registerSessionListeners();

export function createApp() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use(requestId);
  app.use(logRequest);

  app.get("/", (_req: Request, res: Response) => {
    res.send("game night, baby");
  });

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.use("/games", gamesRouter);
  app.use("/players", playersRouter);
  app.use("/sessions", sessionsRouter);
  app.use("/games/:gameId/ratings", ratingsRouter);
  app.use("/tags", tagsRouter);
  app.use("/auth", authRouter);
  app.use("/me", meRouter);
  if (isEnabled("tournaments")) {
    app.use("/tournaments", tournamentsRouter);
  }
  app.use("/stats", statsRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "not found" });
  });

  app.use((err: Error, _req: Request, res: Response, _next: any) => {
    logger.error(err);
    res.status(500).json({ error: "internal" });
  });

  return app;
}
