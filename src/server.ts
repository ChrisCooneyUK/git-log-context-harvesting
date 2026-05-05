import "dotenv/config";
import { createApp } from "./app";
import * as logger from "./logger";
import { DEFAULT_PORT } from "./constants";

const app = createApp();
const port = process.env.PORT || DEFAULT_PORT;

const server = app.listen(port, () => {
  logger.info(`listening on ${port}`);
});

function shutdown(signal: string) {
  logger.info(`${signal} received, draining`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
