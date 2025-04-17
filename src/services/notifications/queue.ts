import fs from "node:fs";
import path from "node:path";
import { Notification } from "../../types";

const FILE = path.join(__dirname, "..", "..", "..", "data", "notifications.json");

function read(): Notification[] {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}
function write(items: Notification[]): void {
  fs.writeFileSync(FILE, JSON.stringify(items, null, 2));
}

export function enqueue(n: Omit<Notification, "id" | "status" | "createdAt" | "attempts">): Notification {
  const all = read();
  const item: Notification = {
    id: all.length + 1,
    status: "queued",
    createdAt: new Date().toISOString(),
    attempts: 0,
    ...n
  };
  all.push(item);
  write(all);
  return item;
}

export function listQueued(): Notification[] {
  return read().filter(n => n.status === "queued");
}

export function markSent(id: number): void {
  const all = read();
  const i = all.findIndex(n => n.id === id);
  if (i === -1) return;
  all[i].status = "sent";
  write(all);
}

export function markFailed(id: number): void {
  const all = read();
  const i = all.findIndex(n => n.id === id);
  if (i === -1) return;
  all[i].status = "failed";
  all[i].attempts += 1;
  write(all);
}
