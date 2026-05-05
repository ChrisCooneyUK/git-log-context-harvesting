import { createLogger, format, transports } from "winston";

const log = createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: format.combine(
    format.timestamp(),
    format.printf(({ level, message, timestamp, ...rest }) => {
      const extra = Object.keys(rest).length ? " " + JSON.stringify(rest) : "";
      return `[${level}] ${timestamp} ${message}${extra}`;
    })
  ),
  transports: [new transports.Console()]
});

export function info(...args: unknown[]) {
  log.info(args.map(a => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
}
export function warn(...args: unknown[]) {
  log.warn(args.map(a => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
}
export function error(...args: unknown[]) {
  log.error(args.map(a => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
}
