import { loadGames, saveGames } from "../gameStore";
import { nextId } from "../lib/id";
import { Game } from "../types";

export interface CreateGameInput {
  name: unknown;
  genre?: unknown;
}

export type CreateGameResult =
  | { ok: true; game: Game }
  | { ok: false; error: string };

export function createGame(input: CreateGameInput | unknown): CreateGameResult {
  // back-compat: callers used to pass just a name string
  const opts: CreateGameInput =
    typeof input === "string" || input == null ? { name: input } : (input as CreateGameInput);

  if (!opts.name || typeof opts.name !== "string") return { ok: false, error: "name is required" };
  const trimmed = opts.name.trim();
  if (!trimmed) return { ok: false, error: "name is required" };
  if (opts.genre !== undefined && typeof opts.genre !== "string") {
    return { ok: false, error: "genre must be a string" };
  }

  const games = loadGames();
  const game: Game = {
    id: nextId(),
    name: trimmed,
    createdAt: new Date().toISOString(),
    ...(opts.genre ? { genre: opts.genre as string } : {})
  };
  games.push(game);
  saveGames(games);
  return { ok: true, game };
}
