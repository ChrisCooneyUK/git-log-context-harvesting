import { loadGames } from "../gameStore";
import { loadRatings } from "../lib/ratingsData";
import { roundedAverage } from "../lib/average";
import { tagsForGame } from "../tagStore";

export function getGameDetail(id: number) {
  const game = loadGames().find(g => g.id === id);
  if (!game) return null;
  const ratings = loadRatings().filter(r => r.gameId === game.id);
  return {
    ...game,
    avgRating: roundedAverage(ratings.map(r => r.score)),
    tags: tagsForGame(game.id)
  };
}
