import { config } from "./config.js";
import { createLogger } from "../../logging_middleware/index.js";
import { fetchNotifications } from "./notificationApi.js";
import { getTopUnreadNotifications } from "./priority.js";

const logger = createLogger({
  level: config.logLevel,
  service: "campus-notifications-stage-1",
});

async function main() {
  const notifications = await logger.around("fetch-notifications", () =>
    fetchNotifications({
      apiUrl: config.notificationApiUrl,
      accessToken: config.accessToken,
      logger,
    })
  );

  const prioritized = await logger.around("rank-notifications", async () => {
    const result = getTopUnreadNotifications(notifications, config.topN);
    logger.info("rank-notifications:top-n-selected", {
      requested: config.topN,
      selected: result.length,
    });
    return result;
  });

  printPriorityInbox(prioritized);
}

function printPriorityInbox(notifications) {
  console.log("\nTop Priority Unread Notifications\n");

  if (notifications.length === 0) {
    console.log("No unread notifications found.");
    return;
  }

  console.table(
    notifications.map((notification, index) => ({
      rank: index + 1,
      id: notification.id,
      type: notification.type,
      score: notification.priorityScore,
      createdAt: notification.createdAt,
      title: notification.title,
    }))
  );
}

main().catch((error) => {
  logger.error("application:failed", { error: error.message });
  process.exitCode = 1;
});
