import "dotenv/config";
import { createApp } from "./app";
import * as logger from "./logger";

const app = createApp();
const port = process.env.PORT || 3000;

app.listen(port, () => {
  logger.info(`listening on ${port}`);
});
