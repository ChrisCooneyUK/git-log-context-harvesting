import { loadGames } from "../gameStore";
import { loadRatings } from "../lib/ratingsData";
import { Recommendation } from "../types";

const GENRE_WEIGHTS: Record<string, number> = {
  strategy: 1.0,
  party: 0.8,
  cooperative: 0.9
};

export function genreWeighted(playerId: number, limit = 5): Recommendation[] {
  const ratings = loadRatings();
  const games = loadGames();
  const seen = new Set(ratings.filter(r => r.playerId === playerId).map(r => r.gameId));
  const candidates = games.filter(g => !seen.has(g.id));
  const scored = candidates.map(g => {
    const weight = g.genre ? (GENRE_WEIGHTS[g.genre] ?? 0.5) : 0.5;
    const gameRatings = ratings.filter(r => r.gameId === g.id).map(r => r.score);
    const avg = gameRatings.length === 0 ? 5 : gameRatings.reduce((a, b) => a + b, 0) / gameRatings.length;
    return { gameId: g.id, score: (avg / 10) * weight, reason: `${g.genre ?? "no-genre"} weighted` };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
