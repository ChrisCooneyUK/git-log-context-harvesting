import { loadGames } from "../gameStore";
import { loadRatings } from "../lib/ratingsData";
import { Recommendation } from "../types";

export function recommend(playerId: number, limit = 5): Recommendation[] {
  const games = loadGames();
  const ratings = loadRatings();
  const seen = new Set(ratings.filter(r => r.playerId === playerId).map(r => r.gameId));
  const candidates = games.filter(g => !seen.has(g.id));
  // dumb: first N
  return candidates.slice(0, limit).map(g => ({
    gameId: g.id,
    score: 0.5,
    reason: "you haven't tried this yet"
  }));
}
