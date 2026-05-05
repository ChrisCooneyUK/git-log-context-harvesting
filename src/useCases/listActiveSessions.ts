import { SessionRepository } from "../sessionRepository";
import { Session } from "../types";

export function listActiveSessions(): Session[] {
  return SessionRepository.all().filter(s => !s.endedAt);
}
