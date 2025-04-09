import { Router, Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { Rating } from "../types";

const FILE = path.join(__dirname, "..", "..", "data", "ratings.json");

function load(): Rating[] {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}
function save(list: Rating[]): void {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
}

const router = Router({ mergeParams: true });

router.get("/", (req: Request, res: Response) => {
  const gameId = parseInt(req.params.gameId);
  res.json(load().filter(r => r.gameId === gameId));
});

router.post("/", (req: Request, res: Response) => {
  const gameId = parseInt(req.params.gameId);
  const { playerId, score } = req.body;
  if (typeof playerId !== "number") {
    return res.status(400).json({ error: "playerId required" });
  }
  if (typeof score !== "number" || score < 1 || score > 10) {
    return res.status(400).json({ error: "score must be 1-10" });
  }
  const all = load();
  const rating: Rating = {
    id: all.length + 1,
    gameId,
    playerId,
    score,
    createdAt: new Date().toISOString()
  };
  all.push(rating);
  save(all);
  res.status(201).json(rating);
});

export default router;
