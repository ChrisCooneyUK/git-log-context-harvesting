import "dotenv/config";
import { createApp } from "./app";
import * as logger from "./logger";
import { DEFAULT_PORT } from "./constants";

const app = createApp();
const port = process.env.PORT || DEFAULT_PORT;

app.listen(port, () => {
  logger.info(`listening on ${port}`);
});
