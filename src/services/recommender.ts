import { loadGames } from "../gameStore";
import { loadRatings } from "../lib/ratingsData";
import { Recommendation } from "../types";
import { average } from "../lib/average";
import { getCached, setCached } from "./recommender.cache";
import { collaborativeFiltering } from "./recommender.cf";

export function recommend(playerId: number, limit = 5): Recommendation[] {
  const cacheKey = `recs:${playerId}:${limit}`;
  const cached = getCached<Recommendation[]>(cacheKey);
  if (cached) return cached;
  if (process.env.RECOMMENDER === "cf") {
    const cf = collaborativeFiltering(playerId, limit);
    setCached(cacheKey, cf);
    return cf;
  }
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
  const result = scored.slice(0, limit);
  setCached(cacheKey, result);
  return result;
}
