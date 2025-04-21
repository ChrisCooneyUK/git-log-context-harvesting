export interface Game {
  id: number;
  name: string;
  createdAt: string;
  genre?: string;
}

export interface User {
  id: number;
  username: string;
  passwordHash: string;
  role: "admin" | "user";
}

export interface Player {
  id: number;
  name: string;
  email?: string;
}

export interface Notification {
  id: number;
  channel: "email" | "sms" | "webhook";
  to: string;
  template: string;
  payload: Record<string, unknown>;
  status: "queued" | "sent" | "failed";
  createdAt: string;
  attempts: number;
}

export interface Tag {
  id: number;
  name: string;
  color?: string;
}

export interface Recommendation {
  gameId: number;
  score: number;
  reason: string;
}

export interface Rating {
  id: number;
  gameId: number;
  playerId: number;
  /** 1-10 */
  score: number;
  createdAt: string;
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
