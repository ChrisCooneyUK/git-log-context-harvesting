import { Router, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { notFound, badRequest } from "../lib/respond";
import { loadGames, saveGames } from "../gameStore";
import { nextId } from "../lib/id";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(loadGames());
});

router.get("/:id", (req: Request, res: Response) => {
  const games = loadGames();
  const game = games.find((g) => g.id === parseInt(req.params.id));
  if (!game) return notFound(res, "game");
  const { loadRatings } = require("../lib/ratingsData");
  const { average } = require("../lib/average");
  const { tagsForGame } = require("../tagStore");
  const ratings = loadRatings().filter((r: any) => r.gameId === game.id);
  res.json({
    ...game,
    avgRating: average(ratings.map((r: any) => r.score)),
    tags: tagsForGame(game.id)
  });
});

router.post("/", (req: Request, res: Response) => {
  if (!req.body.name || typeof req.body.name !== "string") {
    return badRequest(res, "name is required");
  }
  const games = loadGames();
  const game = { id: nextId(), name: req.body.name, createdAt: new Date().toISOString() };
  games.push(game);
  saveGames(games);
  res.status(StatusCodes.CREATED).json(game);
});

router.put("/:id", (req: Request, res: Response) => {
  const games = loadGames();
  const i = games.findIndex((g) => g.id === parseInt(req.params.id));
  if (i === -1) return res.status(StatusCodes.NOT_FOUND).send("not found");
  games[i].name = req.body.name ?? games[i].name;
  saveGames(games);
  res.json(games[i]);
});

router.delete("/:id", requireAuth, requireAdmin, (req: Request, res: Response) => {
  const games = loadGames();
  const i = games.findIndex((g) => g.id === parseInt(req.params.id));
  if (i === -1) return res.status(StatusCodes.NOT_FOUND).send("not found");
  games.splice(i, 1);
  saveGames(games);
  res.status(StatusCodes.NO_CONTENT).end();
});

router.post("/:id/tags/:tagId", (req: Request, res: Response) => {
  const { attachTag } = require("../tagStore");
  attachTag(parseInt(req.params.id), parseInt(req.params.tagId));
  res.status(204).end();
});

router.delete("/:id/tags/:tagId", (req: Request, res: Response) => {
  const { detachTag } = require("../tagStore");
  const ok = detachTag(parseInt(req.params.id), parseInt(req.params.tagId));
  if (!ok) return res.status(404).json({ error: "link not found" });
  res.status(204).end();
});

router.get("/:id/tags", (req: Request, res: Response) => {
  const { tagsForGame } = require("../tagStore");
  res.json(tagsForGame(parseInt(req.params.id)));
});

router.get("/by-tag/:tagId", (req: Request, res: Response) => {
  const { gamesForTag } = require("../tagStore");
  const games = loadGames();
  const idSet = new Set<number>(gamesForTag(parseInt(req.params.tagId)));
  res.json(games.filter(g => idSet.has(g.id)));
});

// NOTE: must be declared before /:id routes
router.get("/top-rated", (_req: Request, res: Response) => {
  const games = loadGames();
  const { loadRatings } = require("../lib/ratingsData");
  const { average } = require("../lib/average");
  const ratings = loadRatings();
  const scored = games.map((g: any) => ({
    ...g,
    avgRating: average(ratings.filter((r: any) => r.gameId === g.id).map((r: any) => r.score))
  }));
  scored.sort((a: any, b: any) => b.avgRating - a.avgRating);
  res.json(scored.slice(0, 10));
});

router.get("/:id/sessions", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  // intentionally pulled from session repo here, not via a service
  const { SessionRepository } = require("../sessionRepository");
  res.json(SessionRepository.byGame(id));
});

export default router;
