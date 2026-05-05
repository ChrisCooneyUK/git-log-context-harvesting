import { Router, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { notFound, badRequest } from "../lib/respond";
import { loadGames, saveGames } from "../gameStore";
import { nextId } from "../lib/id";
import { createGame } from "../useCases/createGame";
import { getGameDetail } from "../useCases/getGameDetail";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(loadGames());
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

router.get("/:id", (req: Request, res: Response) => {
  const detail = getGameDetail(parseInt(req.params.id));
  if (!detail) return notFound(res, "game");
  res.json(detail);
});

router.post("/", (req: Request, res: Response) => {
  const result = createGame({ name: req.body.name, genre: req.body.genre });
  if (!result.ok) return badRequest(res, result.error);
  res.status(StatusCodes.CREATED).json(result.game);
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

router.get("/by-genre/:genre", (req: Request, res: Response) => {
  const games = loadGames().filter(g => g.genre === req.params.genre);
  res.json(games);
});

router.get("/:id/sessions", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  // intentionally pulled from session repo here, not via a service
  const { SessionRepository } = require("../sessionRepository");
  res.json(SessionRepository.byGame(id));
});

export default router;
