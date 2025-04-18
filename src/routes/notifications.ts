import { Router, Request, Response } from "express";
import { dispatchOnce } from "../services/notifications/dispatch";
import { listQueued } from "../services/notifications/queue";

const router = Router();

router.get("/queued", (_req: Request, res: Response) => {
  res.json(listQueued());
});

router.post("/dispatch", async (_req: Request, res: Response) => {
  await dispatchOnce();
  res.status(204).end();
});

export default router;
