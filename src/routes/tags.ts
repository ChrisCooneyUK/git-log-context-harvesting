import { Router, Request, Response } from "express";
import { listTags, saveTags } from "../tagStore";
import { Tag } from "../types";
import { requireAuth, requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(listTags());
});

const VALID_COLORS = ["red", "blue", "green", "yellow", "purple", "orange", "pink"];

router.post("/", (req: Request, res: Response) => {
  const { name, color } = req.body;
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "name is required" });
  }
  if (color !== undefined && !VALID_COLORS.includes(color)) {
    return res.status(400).json({ error: "color must be one of " + VALID_COLORS.join(", ") });
  }
  const tags = listTags();
  if (tags.find(t => t.name === name)) {
    return res.status(409).json({ error: "tag already exists" });
  }
  const nextId = tags.length === 0 ? 1 : Math.max(...tags.map(t => t.id)) + 1;
  const tag: Tag = { id: nextId, name: name.trim(), color };
  tags.push(tag);
  saveTags(tags);
  res.status(201).json(tag);
});

router.delete("/:id", requireAuth, requireAdmin, (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const tags = listTags();
  const i = tags.findIndex(t => t.id === id);
  if (i === -1) return res.status(404).json({ error: "tag not found" });
  tags.splice(i, 1);
  saveTags(tags);
  res.status(204).end();
});

router.get("/:id/stats", (req: Request, res: Response) => {
  const { gamesForTag } = require("../tagStore");
  const id = parseInt(req.params.id);
  res.json({ tagId: id, gameCount: gamesForTag(id).length });
});

export default router;
