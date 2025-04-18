import { listQueued, markSent, markFailed } from "./queue";
import { sendEmail } from "./email";
import { sendSms } from "./sms";
import { sendWebhook } from "./webhook";
import { takeBudget } from "./limits";

export async function dispatchOnce(): Promise<void> {
  const queued = listQueued();
  for (const n of queued) {
    if (!takeBudget(n.channel)) continue;
    try {
      if (n.channel === "email") await sendEmail(n);
      else if (n.channel === "sms") await sendSms(n);
      else if (n.channel === "webhook") await sendWebhook(n);
      markSent(n.id);
    } catch {
      markFailed(n.id);
    }
  }
}
