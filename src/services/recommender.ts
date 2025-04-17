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
  const strategy = process.env.RECOMMENDER || "avg";
  if (strategy === "cf") {
    const cf = collaborativeFiltering(playerId, limit);
    setCached(cacheKey, cf);
    return cf;
  }
  if (strategy === "genre") {
    const { genreWeighted } = require("./recommender.genre");
    const gw = genreWeighted(playerId, limit);
    setCached(cacheKey, gw);
    return gw;
  }
  const games = loadGames();
  const ratings = loadRatings();
  const seen = new Set(ratings.filter(r => r.playerId === playerId).map(r => r.gameId));
  const scored = games
    .filter(g => !seen.has(g.id))
    .map(g => {
      const gameRatings = ratings.filter(r => r.gameId === g.id).map(r => r.score);
      const avg = average(gameRatings);
      // small confidence boost for games with more ratings
      const confidence = Math.min(1, gameRatings.length / 5);
      return {
        gameId: g.id,
        score: (avg / 10) * (0.5 + 0.5 * confidence),
        reason: `avg ${avg.toFixed(1)} (${gameRatings.length} ratings)`
      };
    });
  scored.sort((a, b) => b.score - a.score);
  const result = scored.slice(0, limit);
  setCached(cacheKey, result);
  return result;
}
