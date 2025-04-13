import { loadRatings } from "../lib/ratingsData";

export function similarity(playerA: number, playerB: number): number {
  const ratings = loadRatings();
  const a = ratings.filter(r => r.playerId === playerA);
  const b = ratings.filter(r => r.playerId === playerB);
  const aMap = new Map(a.map(r => [r.gameId, r.score]));
  const bMap = new Map(b.map(r => [r.gameId, r.score]));
  let common = 0;
  let agreement = 0;
  for (const [gid, aScore] of aMap) {
    const bScore = bMap.get(gid);
    if (bScore !== undefined) {
      common++;
      agreement += 1 - Math.abs(aScore - bScore) / 10;
    }
  }
  // Without overlap, similarity is undefined — return 0 so they're not picked
  return common === 0 ? 0 : agreement / common;
}

export function similarPlayers(playerId: number, top = 5): { playerId: number; sim: number }[] {
  const ratings = loadRatings();
  const others = new Set(ratings.map(r => r.playerId));
  others.delete(playerId);
  const sims = Array.from(others).map(id => ({ playerId: id, sim: similarity(playerId, id) }));
  sims.sort((a, b) => b.sim - a.sim);
  return sims.slice(0, top);
}
