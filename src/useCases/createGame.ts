import { loadGames, saveGames } from "../gameStore";
import { nextId } from "../lib/id";
import { Game } from "../types";

export type CreateGameResult =
  | { ok: true; game: Game }
  | { ok: false; error: string };

export function createGame(name: unknown): CreateGameResult {
  if (!name || typeof name !== "string") return { ok: false, error: "name is required" };
  const trimmed = name.trim();
  if (!trimmed) return { ok: false, error: "name is required" };

  const games = loadGames();
  const game: Game = { id: nextId(), name: trimmed, createdAt: new Date().toISOString() };
  games.push(game);
  saveGames(games);
  return { ok: true, game };
}
