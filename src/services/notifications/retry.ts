import { Notification } from "../../types";

const MAX_ATTEMPTS = 3;

export function shouldRetry(n: Notification): boolean {
  return n.status !== "sent" && n.attempts < MAX_ATTEMPTS;
}
