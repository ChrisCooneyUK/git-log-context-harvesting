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
