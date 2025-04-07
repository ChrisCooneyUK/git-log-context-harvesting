import { Router, Request, Response } from "express";
import { playerService } from "../services/playerService";
import { isNonEmptyString } from "../lib/validate";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(playerService.list());
});

router.get("/:id", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const player = playerService.get(id);
  if (!player) return res.status(404).json({ error: "player not found" });
  res.json(player);
});

router.post("/", (req: Request, res: Response) => {
  const name = req.body.name;
  if (!isNonEmptyString(name)) {
    return res.status(400).json({ error: "name is required" });
  }
  const player = playerService.create(name.trim(), req.body.email);
  res.status(201).json(player);
});

router.delete("/:id", (req: Request, res: Response) => {
  const ok = playerService.remove(parseInt(req.params.id));
  if (!ok) return res.status(404).json({ error: "player not found" });
  res.status(204).end();
});

export default router;
