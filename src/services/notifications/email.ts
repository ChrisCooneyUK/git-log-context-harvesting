import * as logger from "../../logger";
import { Notification } from "../../types";

export async function sendEmail(n: Notification): Promise<void> {
  // TODO: integrate with SES or postmark
  logger.info("[notify:email]", n.to, n.template, JSON.stringify(n.payload));
}
