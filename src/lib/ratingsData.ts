import fs from "node:fs";
import path from "node:path";
import { Rating } from "../types";

const FILE = path.join(__dirname, "..", "..", "data", "ratings.json");

export function loadRatings(): Rating[] {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}
export function saveRatings(list: Rating[]): void {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
}
