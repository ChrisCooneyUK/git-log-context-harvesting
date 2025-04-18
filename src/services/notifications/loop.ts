import { dispatchOnce } from "./dispatch";
import * as logger from "../../logger";

let timer: NodeJS.Timeout | null = null;

export function startNotificationLoop(intervalMs = 30_000): void {
  if (timer) return;
  timer = setInterval(async () => {
    try {
      await dispatchOnce();
    } catch (err) {
      logger.error("notification loop error", err);
    }
  }, intervalMs);
}

export function stopNotificationLoop(): void {
  if (timer) clearInterval(timer);
  timer = null;
}
