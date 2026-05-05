import { on } from "../lib/events";
import * as logger from "../logger";
import { Session } from "../types";

export function register(): void {
  on<Session>("session.started", s => logger.info("session started", s.id, "game", s.gameId));
  on<Session>("session.ended", s => {
    const dur = s.endedAt ? Math.round((new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime()) / 60000) : 0;
    logger.info("session ended", s.id, "winner", s.winnerId ?? "—", `${dur}m`);
  });
}
