import fs from "node:fs";
import path from "node:path";
import { Session } from "./types";

const DATA = path.join(__dirname, "..", "data", "sessions.json");

function loadFile(): Session[] {
  return JSON.parse(fs.readFileSync(DATA, "utf8"));
}
function saveFile(sessions: Session[]): void {
  fs.writeFileSync(DATA, JSON.stringify(sessions, null, 2));
}

export const SessionRepository = {
  all(): Session[] { return loadFile(); },
  byId(id: number): Session | undefined { return loadFile().find(s => s.id === id); },
  byGame(gameId: number): Session[] { return loadFile().filter(s => s.gameId === gameId); },
  byPlayer(playerId: number): Session[] {
    return loadFile().filter(s => s.playerIds.includes(playerId));
  },
  insert(s: Omit<Session, "id">): Session {
    const all = loadFile();
    const session: Session = { id: all.length + 1, ...s };
    all.push(session);
    saveFile(all);
    return session;
  },
  update(id: number, patch: Partial<Session>): Session | undefined {
    const all = loadFile();
    const i = all.findIndex(s => s.id === id);
    if (i === -1) return undefined;
    all[i] = { ...all[i], ...patch };
    saveFile(all);
    return all[i];
  },
  remove(id: number): boolean {
    const all = loadFile();
    const i = all.findIndex(s => s.id === id);
    if (i === -1) return false;
    all.splice(i, 1);
    saveFile(all);
    return true;
  }
};
