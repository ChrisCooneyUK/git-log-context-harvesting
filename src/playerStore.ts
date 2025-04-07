import fs from "node:fs";
import path from "node:path";
import { Player } from "./types";

const DATA_FILE = path.join(__dirname, "..", "data", "players.json");

export class PlayerStore {
  private read(): Player[] {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  }
  private write(players: Player[]): void {
    fs.writeFileSync(DATA_FILE, JSON.stringify(players, null, 2));
  }
  list(): Player[] {
    return this.read();
  }
  get(id: number): Player | undefined {
    return this.read().find((p) => p.id === id);
  }
  create(name: string, email?: string): Player {
    const players = this.read();
    const player: Player = { id: players.length + 1, name, email };
    players.push(player);
    this.write(players);
    return player;
  }
  remove(id: number): boolean {
    const players = this.read();
    const i = players.findIndex((p) => p.id === id);
    if (i === -1) return false;
    players.splice(i, 1);
    this.write(players);
    return true;
  }
}

export const playerStore = new PlayerStore();
