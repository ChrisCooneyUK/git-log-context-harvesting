import fs from "node:fs";
import path from "node:path";
import { User } from "./types";

const FILE = path.join(__dirname, "..", "data", "users.json");

export function readUsers(): User[] {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}
export function writeUsers(users: User[]): void {
  fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
}
export function findByUsername(username: string): User | undefined {
  return readUsers().find(u => u.username === username);
}
export function findById(id: number): User | undefined {
  return readUsers().find(u => u.id === id);
}
