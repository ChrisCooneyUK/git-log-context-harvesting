import { Router, Request, Response } from "express";
import { listTags, saveTags } from "../tagStore";
import { Tag } from "../types";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(listTags());
});

router.post("/", (req: Request, res: Response) => {
  const { name, color } = req.body;
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "name is required" });
  }
  const tags = listTags();
  if (tags.find(t => t.name === name)) {
    return res.status(409).json({ error: "tag already exists" });
  }
  const tag: Tag = { id: tags.length + 1, name: name.trim(), color };
  tags.push(tag);
  saveTags(tags);
  res.status(201).json(tag);
});

export default router;
