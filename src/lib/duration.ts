export function durationMs(startIso: string, endIso?: string): number {
  if (!endIso) return 0;
  return new Date(endIso).getTime() - new Date(startIso).getTime();
}

export function durationMinutes(startIso: string, endIso?: string): number {
  return Math.round(durationMs(startIso, endIso) / 60000);
}
