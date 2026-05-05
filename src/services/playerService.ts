import { playerStore } from "../playerStore";
import { Player } from "../types";

export class PlayerService {
  list(): Player[] { return playerStore.list(); }
  get(id: number): Player | undefined { return playerStore.get(id); }
  create(name: string, email?: string): Player { return playerStore.create(name, email); }
  remove(id: number): boolean { return playerStore.remove(id); }

  /** @deprecated use list() — kept for the dashboard until v0.2 */
  all(): Player[] { return playerStore.list(); }
}

export const playerService = new PlayerService();
