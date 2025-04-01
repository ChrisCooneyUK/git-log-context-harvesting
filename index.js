const express = require("express");
const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send("game night, baby");
});

app.listen(port, () => {
  console.log("listening on " + port);
});
