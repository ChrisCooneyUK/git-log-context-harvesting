import * as logger from "../../logger";
import { Notification } from "../../types";

export async function sendSms(n: Notification): Promise<void> {
  logger.info("[notify:sms]", n.to, n.template);
}
