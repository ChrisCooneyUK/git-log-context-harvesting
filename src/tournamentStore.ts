import fs from "node:fs";
import path from "node:path";
import { Tournament } from "./types";

const FILE = path.join(__dirname, "..", "data", "tournaments.json");

export function readTournaments(): Tournament[] {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

export function writeTournaments(rows: Tournament[]): void {
  fs.writeFileSync(FILE, JSON.stringify(rows, null, 2));
}

export function findById(id: number): Tournament | undefined {
  return readTournaments().find(t => t.id === id);
}
