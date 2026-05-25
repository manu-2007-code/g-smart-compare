import cron from "node-cron";
import { logger } from "../lib/logger";
import { getAllProducts } from "./productService";

let schedulerStarted = false;

export function startScheduler(): void {
  if (schedulerStarted) return;
  schedulerStarted = true;

  cron.schedule("0 * * * *", async () => {
    logger.info("Running hourly product cache refresh");
    try {
      const products = await getAllProducts();
      logger.info({ count: products.length }, "Product cache refreshed");
    } catch (err) {
      logger.error({ err }, "Product cache refresh failed");
    }
  });

  cron.schedule("0 0 * * *", () => {
    logger.info("Daily trending product recalculation triggered");
  });

  logger.info("Scheduler started");
}
