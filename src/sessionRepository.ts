import fs from "node:fs";
import path from "node:path";
import { Session } from "./types";

const DATA = path.join(__dirname, "..", "data", "sessions.json");

function readAll(): Session[] {
  return JSON.parse(fs.readFileSync(DATA, "utf8"));
}
function writeAll(sessions: Session[]): void {
  fs.writeFileSync(DATA, JSON.stringify(sessions, null, 2));
}

export const SessionRepository = {
  all(): Session[] { return readAll(); },
  byId(id: number): Session | undefined { return readAll().find(s => s.id === id); },
  byGame(gameId: number): Session[] { return readAll().filter(s => s.gameId === gameId); },
  insert(s: Omit<Session, "id">): Session {
    const all = readAll();
    const session: Session = { id: all.length + 1, ...s };
    all.push(session);
    writeAll(all);
    return session;
  },
  update(id: number, patch: Partial<Session>): Session | undefined {
    const all = readAll();
    const i = all.findIndex(s => s.id === id);
    if (i === -1) return undefined;
    all[i] = { ...all[i], ...patch };
    writeAll(all);
    return all[i];
  },
  remove(id: number): boolean {
    const all = readAll();
    const i = all.findIndex(s => s.id === id);
    if (i === -1) return false;
    all.splice(i, 1);
    writeAll(all);
    return true;
  }
};
