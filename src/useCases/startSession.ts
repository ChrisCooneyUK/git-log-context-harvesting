import { SessionRepository } from "../sessionRepository";
import { Session } from "../types";
import { MAX_PLAYERS_PER_SESSION } from "../constants";
import * as statsCache from "../services/statsCache";

export interface StartSessionInput {
  gameId: number;
  playerIds: number[];
  notes?: string;
}

export type StartSessionResult =
  | { ok: true; session: Session }
  | { ok: false; error: string };

export function startSession(input: StartSessionInput): StartSessionResult {
  if (typeof input.gameId !== "number") return { ok: false, error: "gameId required" };
  if (!Array.isArray(input.playerIds) || input.playerIds.length === 0) {
    return { ok: false, error: "playerIds must be a non-empty array" };
  }
  if (input.playerIds.length > MAX_PLAYERS_PER_SESSION) {
    return { ok: false, error: `max ${MAX_PLAYERS_PER_SESSION} players per session` };
  }
  if (input.notes !== undefined && typeof input.notes !== "string") {
    return { ok: false, error: "notes must be a string" };
  }
  const session = SessionRepository.insert({
    gameId: input.gameId,
    playerIds: input.playerIds,
    startedAt: new Date().toISOString(),
    notes: input.notes
  });
  statsCache.clear();
  return { ok: true, session };
}
