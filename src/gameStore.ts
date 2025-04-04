import fs from "node:fs";
import path from "node:path";
import { Game } from "./types";

const DATA_FILE = path.join(__dirname, "..", "data", "games.json");

export function loadGames(): Game[] {
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

export function saveGames(games: Game[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(games, null, 2));
}
