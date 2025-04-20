import express, { Request, Response } from "express";
import * as logger from "./logger";
import { requestId } from "./middleware/requestId";
import { logRequest } from "./middleware/log";
import gamesRouter from "./routes/games";
import playersRouter from "./routes/players";
import sessionsRouter from "./routes/sessions";
import ratingsRouter from "./routes/ratings";
import recommendationsRouter from "./routes/recommendations";
import tagsRouter from "./routes/tags";
import notificationsRouter from "./routes/notifications";
import authRouter from "./routes/auth";
import meRouter from "./routes/me";
import { requireAuth, requireAdmin } from "./middleware/auth";

export function createApp() {
  const app = express();
  app.use(express.json());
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
  app.use("/recommendations", recommendationsRouter);
  app.use("/tags", tagsRouter);
  app.use("/notifications", notificationsRouter);
  app.use("/auth", authRouter);
  app.use("/me", meRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "not found" });
  });

  app.use((err: Error, _req: Request, res: Response, _next: any) => {
    logger.error(err);
    res.status(500).json({ error: "internal" });
  });

  return app;
}
