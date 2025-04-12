import { loadGames } from "../gameStore";
import { loadRatings } from "../lib/ratingsData";
import { Recommendation } from "../types";
import { similarPlayers } from "./recommender.similarity";

export function collaborativeFiltering(playerId: number, limit = 5): Recommendation[] {
  const ratings = loadRatings();
  const games = loadGames();
  const peers = similarPlayers(playerId, 10);
  const seen = new Set(ratings.filter(r => r.playerId === playerId).map(r => r.gameId));
  const acc = new Map<number, { sum: number; weight: number }>();
  for (const peer of peers) {
    if (peer.sim <= 0) continue;
    const peerRatings = ratings.filter(r => r.playerId === peer.playerId);
    for (const r of peerRatings) {
      if (seen.has(r.gameId)) continue;
      const cur = acc.get(r.gameId) ?? { sum: 0, weight: 0 };
      cur.sum += r.score * peer.sim;
      cur.weight += peer.sim;
      acc.set(r.gameId, cur);
    }
  }
  const recs: Recommendation[] = [];
  for (const [gameId, { sum, weight }] of acc) {
    if (weight === 0) continue;
    const game = games.find(g => g.id === gameId);
    if (!game) continue;
    recs.push({ gameId, score: sum / weight / 10, reason: `peers liked it` });
  }
  recs.sort((a, b) => b.score - a.score);
  return recs.slice(0, limit);
}
