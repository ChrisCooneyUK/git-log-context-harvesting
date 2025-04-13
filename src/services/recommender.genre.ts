// stub: genre-weighted recommender, will be wired up later
import { loadGames } from "../gameStore";
import { loadRatings } from "../lib/ratingsData";
import { Recommendation } from "../types";

const GENRE_WEIGHTS: Record<string, number> = {
  strategy: 1.0,
  party: 0.8,
  cooperative: 0.9
};

export function genreWeighted(playerId: number, limit = 5): Recommendation[] {
  // TODO: actually use GENRE_WEIGHTS once games have genres
  void GENRE_WEIGHTS;
  void playerId;
  void limit;
  return [];
}
