import * as logger from "../../logger";
import { Notification } from "../../types";

export async function sendWebhook(n: Notification): Promise<void> {
  try {
    const r = await fetch(n.to, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ template: n.template, payload: n.payload })
    });
    if (!r.ok) throw new Error(`webhook failed: ${r.status}`);
  } catch (err) {
    logger.error("[notify:webhook]", err);
    throw err;
  }
}
