import "dotenv/config";
import express, { Request, Response } from "express";
import { loadGames, saveGames } from "./gameStore";
import * as logger from "./logger";
import { requestId } from "./middleware/requestId";
import { logRequest } from "./middleware/log";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(requestId);
app.use(logRequest);

app.get("/", (_req: Request, res: Response) => {
  res.send("game night, baby");
});

app.get("/games", (_req: Request, res: Response) => {
  res.json(loadGames());
});

app.get("/games/:id", (req: Request, res: Response) => {
  const games = loadGames();
  const game = games.find((g) => g.id === parseInt(req.params.id));
  if (!game) return res.status(404).send("not found");
  res.json(game);
});

app.post("/games", (req: Request, res: Response) => {
  if (!req.body.name || typeof req.body.name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  const games = loadGames();
  const game = { id: games.length + 1, name: req.body.name };
  games.push(game);
  saveGames(games);
  res.status(201).json(game);
});

app.delete("/games/:id", (req: Request, res: Response) => {
  const games = loadGames();
  const i = games.findIndex((g) => g.id === parseInt(req.params.id));
  if (i === -1) return res.status(404).send("not found");
  games.splice(i, 1);
  saveGames(games);
  res.status(204).end();
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "not found" });
});

app.use((err: Error, _req: Request, res: Response, _next: any) => {
  logger.error(err);
  res.status(500).json({ error: "internal" });
});

app.listen(port, () => {
  logger.info(`listening on ${port}`);
});
