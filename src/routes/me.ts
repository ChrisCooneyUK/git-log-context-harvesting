import { Router, Response } from "express";
import { AuthedRequest, requireAuth } from "../middleware/auth";
import { userFromPayload } from "../services/auth";

const router = Router();

router.get("/", requireAuth, (req: AuthedRequest, res: Response) => {
  if (!req.user) return res.status(401).end();
  const u = userFromPayload(req.user);
  if (!u) return res.status(404).end();
  const { passwordHash, ...safe } = u;
  res.json(safe);
});

export default router;
