import { loadGames } from "../gameStore";
import { loadRatings } from "../lib/ratingsData";
import { Recommendation } from "../types";
import { average } from "../lib/average";

export function recommend(playerId: number, limit = 5): Recommendation[] {
  const games = loadGames();
  const ratings = loadRatings();
  const seen = new Set(ratings.filter(r => r.playerId === playerId).map(r => r.gameId));
  const scored = games
    .filter(g => !seen.has(g.id))
    .map(g => {
      const gameRatings = ratings.filter(r => r.gameId === g.id).map(r => r.score);
      return {
        gameId: g.id,
        score: average(gameRatings) / 10,
        reason: `average rating ${average(gameRatings).toFixed(1)}`
      };
    });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
