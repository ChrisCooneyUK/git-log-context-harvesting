import { Router, Request, Response } from "express";
import { dispatchOnce } from "../services/notifications/dispatch";
import { listQueued } from "../services/notifications/queue";
import { stopNotificationLoop } from "../services/notifications/loop";

const router = Router();

router.get("/queued", (_req: Request, res: Response) => {
  res.json(listQueued());
});

router.post("/dispatch", async (_req: Request, res: Response) => {
  await dispatchOnce();
  res.status(204).end();
});

router.post("/_debug/stop", (_req: Request, res: Response) => {
  stopNotificationLoop();
  res.status(204).end();
});

router.get("/stats", (_req: Request, res: Response) => {
  const fs = require("node:fs");
  const path = require("node:path");
  const FILE = path.join(__dirname, "..", "..", "data", "notifications.json");
  const all = JSON.parse(fs.readFileSync(FILE, "utf8"));
  const byStatus: Record<string, number> = { queued: 0, sent: 0, failed: 0 };
  for (const n of all) byStatus[n.status] = (byStatus[n.status] ?? 0) + 1;
  res.json(byStatus);
});

export default router;
