import { playerStore } from "../playerStore";
import { Player } from "../types";

export class PlayerService {
  list(): Player[] { return playerStore.list(); }
  get(id: number): Player | undefined { return playerStore.get(id); }
  create(name: string, email?: string): Player { return playerStore.create(name, email); }
  remove(id: number): boolean { return playerStore.remove(id); }
}

export const playerService = new PlayerService();
