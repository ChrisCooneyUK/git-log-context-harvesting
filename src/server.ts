import "dotenv/config";
import { createApp } from "./app";
import * as logger from "./logger";
import { DEFAULT_PORT } from "./constants";
import { startNotificationLoop } from "./services/notifications/loop";

const app = createApp();
const port = process.env.PORT || DEFAULT_PORT;

app.listen(port, () => {
  logger.info(`listening on ${port}`);
  if (process.env.NOTIFICATIONS !== "off") startNotificationLoop();
});
