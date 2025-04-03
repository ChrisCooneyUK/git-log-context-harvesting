require("dotenv").config();
const express = require("express");
const app = express();
const port = process.env.PORT || 3000;

const games = require("./gameStore");

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("game night, baby");
});

app.get("/games", (req, res) => {
  res.json(games);
});

app.get("/games/:id", (req, res) => {
  const game = games.find(g => g.id === parseInt(req.params.id));
  if (!game) return res.status(404).send("not found");
  res.json(game);
});

app.post("/games", (req, res) => {
  if (!req.body.name || typeof req.body.name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  const game = { id: games.length + 1, name: req.body.name };
  games.push(game);
  res.status(201).json(game);
});

app.delete("/games/:id", (req, res) => {
  const i = games.findIndex(g => g.id === parseInt(req.params.id));
  if (i === -1) return res.status(404).send("not found");
  games.splice(i, 1);
  res.status(204).end();
});

app.listen(port, () => {
  console.log(`listening on ${port}`);
});
