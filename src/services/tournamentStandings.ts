import { SessionRepository } from "../sessionRepository";
import { findById } from "../tournamentStore";

export interface Standing {
  playerId: number;
  wins: number;
  played: number;
}

export function standings(tournamentId: number): Standing[] {
  const t = findById(tournamentId);
  if (!t) return [];
  const sessions = t.sessionIds
    .map(id => SessionRepository.byId(id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  const tally: Record<number, Standing> = {};
  for (const s of sessions) {
    for (const pid of s.playerIds) {
      tally[pid] ||= { playerId: pid, wins: 0, played: 0 };
      tally[pid].played += 1;
      if (s.winnerId === pid) tally[pid].wins += 1;
    }
  }
  return Object.values(tally).sort((a, b) => b.wins - a.wins);
}
