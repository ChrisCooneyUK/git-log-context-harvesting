import fs from "node:fs";
import path from "node:path";
import { Tag } from "./types";

const FILE = path.join(__dirname, "..", "data", "tags.json");
const LINK_FILE = path.join(__dirname, "..", "data", "game_tags.json");

if (!fs.existsSync(LINK_FILE)) fs.writeFileSync(LINK_FILE, "[]");

export function listTags(): Tag[] {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}
export function saveTags(tags: Tag[]): void {
  fs.writeFileSync(FILE, JSON.stringify(tags, null, 2));
}

// NOTE: link file is named game_tags.json (snake_case); we should normalise eventually
interface GameTag { gameId: number; tagId: number; }

export function listLinks(): GameTag[] {
  return JSON.parse(fs.readFileSync(LINK_FILE, "utf8"));
}
export function saveLinks(links: GameTag[]): void {
  fs.writeFileSync(LINK_FILE, JSON.stringify(links, null, 2));
}

export function tagsForGame(gameId: number): Tag[] {
  const tags = listTags();
  const links = listLinks().filter(l => l.gameId === gameId);
  return links.map(l => tags.find(t => t.id === l.tagId)).filter((t): t is Tag => !!t);
}

export function gamesForTag(tagId: number): number[] {
  return listLinks().filter(l => l.tagId === tagId).map(l => l.gameId);
}

export function attachTag(gameId: number, tagId: number): void {
  const links = listLinks();
  if (!links.find(l => l.gameId === gameId && l.tagId === tagId)) {
    links.push({ gameId, tagId });
    saveLinks(links);
  }
}

export function detachTag(gameId: number, tagId: number): boolean {
  const links = listLinks();
  const i = links.findIndex(l => l.gameId === gameId && l.tagId === tagId);
  if (i === -1) return false;
  links.splice(i, 1);
  saveLinks(links);
  return true;
}
