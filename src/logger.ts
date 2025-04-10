export function info(...args: unknown[]) {
  console.log("[info]", new Date().toISOString(), ...args);
}
export function warn(...args: unknown[]) {
  console.warn("[warn]", new Date().toISOString(), ...args);
}

export function error(...args: unknown[]) {
  console.error("[error]", new Date().toISOString(), ...args);
}
