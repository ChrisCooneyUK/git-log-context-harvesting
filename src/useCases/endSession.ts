import { SessionRepository } from "../sessionRepository";
import { Session } from "../types";
import { emit } from "../lib/events";

export type EndSessionResult =
  | { ok: true; session: Session }
  | { ok: false; status: number; error: string };

export function endSession(id: number, winnerId?: number): EndSessionResult {
  const existing = SessionRepository.byId(id);
  if (!existing) return { ok: false, status: 404, error: "session not found" };
  if (winnerId !== undefined) {
    if (typeof winnerId !== "number") return { ok: false, status: 400, error: "winnerId must be a number" };
    if (!existing.playerIds.includes(winnerId)) {
      return { ok: false, status: 400, error: "winner must be one of the session players" };
    }
  }
  const session = SessionRepository.update(id, {
    endedAt: new Date().toISOString(),
    winnerId
  })!;
  emit("session.ended", session);
  return { ok: true, session };
}
