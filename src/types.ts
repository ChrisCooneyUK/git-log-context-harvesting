export interface Game {
  id: number;
  name: string;
  createdAt: string;
}

export interface Player {
  id: number;
  name: string;
  email?: string;
}

export interface Session {
  id: number;
  gameId: number;
  playerIds: number[];
  startedAt: string;
  endedAt?: string;
  winnerId?: number;
  notes?: string;
}
