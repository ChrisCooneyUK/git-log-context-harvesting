import { Router, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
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
  // embed avg rating
  const fs = require("node:fs");
  const path = require("node:path");
  const FILE = path.join(__dirname, "..", "..", "data", "ratings.json");
  const ratings = JSON.parse(fs.readFileSync(FILE, "utf8")).filter((r: any) => r.gameId === game.id);
  const { average } = require("../lib/average");
  res.json({ ...game, avgRating: average(ratings.map((r: any) => r.score)) });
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

router.delete("/:id", (req: Request, res: Response) => {
  const games = loadGames();
  const i = games.findIndex((g) => g.id === parseInt(req.params.id));
  if (i === -1) return res.status(StatusCodes.NOT_FOUND).send("not found");
  games.splice(i, 1);
  saveGames(games);
  res.status(StatusCodes.NO_CONTENT).end();
});

router.get("/:id/sessions", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  // intentionally pulled from session repo here, not via a service
  const { SessionRepository } = require("../sessionRepository");
  res.json(SessionRepository.byGame(id));
});

export default router;
