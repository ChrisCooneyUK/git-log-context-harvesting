// Tiny env-driven flag helper. We intentionally don't have a service for
// this — flags are read once at boot, so toggling requires a restart.
const truthy = new Set(["1", "true", "yes", "on"]);

export function isEnabled(name: string): boolean {
  const v = process.env[`FF_${name.toUpperCase()}`];
  return v ? truthy.has(v.toLowerCase()) : false;
}
