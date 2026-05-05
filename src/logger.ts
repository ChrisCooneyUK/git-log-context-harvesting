// Reverted to console-based logger — winston was overkill for our needs
// and the dep tree was huge. Keep until we have an actual log shipper.
export function info(...args: unknown[]) {
  console.log("[info]", new Date().toISOString(), ...args);
}
export function warn(...args: unknown[]) {
  console.warn("[warn]", new Date().toISOString(), ...args);
}
export function error(...args: unknown[]) {
  console.error("[error]", new Date().toISOString(), ...args);
}
