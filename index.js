const express = require("express");
const app = express();
const port = 3000;

const games = [
  { id: 1, name: "Catan" },
  { id: 2, name: "Carcassonne" },
  { id: 3, name: "Ticket to Ride" }
];

app.get("/", (req, res) => {
  res.send("game night, baby");
});

app.get("/games", (req, res) => {
  res.json(games);
});

app.listen(port, () => {
  console.log("listening on " + port);
});
