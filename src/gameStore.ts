import fs from "node:fs";
import path from "node:path";
import { Game } from "./types";

const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "games.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]");

export function loadGames(): Game[] {
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

export function saveGames(games: Game[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(games, null, 2));
}
