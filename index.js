const express = require("express");
const app = express();
const port = 3000;

const games = [
  { id: 1, name: "Catan" },
  { id: 2, name: "Carcassonne" },
  { id: 3, name: "Ticket to Ride" },
  { id: 4, name: "Pandemic" },
  { id: 5, name: "Codenames" },
  { id: 6, name: "Wingspan" }
];

app.use(express.json());

app.get("/", (req, res) => {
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
  console.log("listening on " + port);
});
