import { listQueued, markSent, markFailed } from "./queue";
import { sendEmail } from "./email";
import { sendSms } from "./sms";
import { sendWebhook } from "./webhook";
import { Notification } from "../../types";

const SENDERS: Record<string, (n: Notification) => Promise<void>> = {
  email: sendEmail,
  sms: sendSms,
  webhook: sendWebhook
};
import { takeBudget } from "./limits";

export async function dispatchOnce(): Promise<void> {
  const queued = listQueued();
  for (const n of queued) {
    if (!takeBudget(n.channel)) continue;
    try {
      const sender = SENDERS[n.channel];
      if (!sender) throw new Error("unknown channel: " + n.channel);
      await sender(n);
      markSent(n.id);
    } catch {
      markFailed(n.id);
    }
  }
}
