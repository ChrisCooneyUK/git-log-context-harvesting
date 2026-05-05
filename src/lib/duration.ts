export function durationMs(startIso: string, endIso?: string): number {
  if (!endIso) return 0;
  return new Date(endIso).getTime() - new Date(startIso).getTime();
}

export function durationMinutes(startIso: string, endIso?: string): number {
  return Math.round(durationMs(startIso, endIso) / 60000);
}

export function formatDuration(ms: number): string {
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h${m}m`;
}
