import { on } from "../lib/events";
import * as logger from "../logger";
import { Session } from "../types";

export function register(): void {
  on<Session>("session.started", s => logger.info("session started", s.id, "game", s.gameId));
  on<Session>("session.ended", s => logger.info("session ended", s.id, "winner", s.winnerId ?? "—"));
}
