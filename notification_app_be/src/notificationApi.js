export async function fetchNotifications({ apiUrl, accessToken, logger }) {
  if (!apiUrl) {
    throw new Error("NOTIFICATION_API_URL is required. Copy .env.example to .env and set the provided API URL.");
  }

  const headers = {
    Accept: "application/json",
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  logger.debug("notification-api:request", { apiUrl });

  const response = await fetch(apiUrl, { method: "GET", headers });
  const bodyText = await response.text();

  if (!response.ok) {
    throw new Error(`Notification API returned ${response.status}: ${bodyText}`);
  }

  try {
    const parsed = JSON.parse(bodyText);
    const notifications = extractNotifications(parsed);
    logger.info("notification-api:received", { count: notifications.length });
    return notifications;
  } catch (error) {
    throw new Error(`Notification API returned invalid JSON: ${error.message}`);
  }
}

function extractNotifications(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  const candidateKeys = ["notifications", "data", "items", "result", "results"];
  for (const key of candidateKeys) {
    if (Array.isArray(payload?.[key])) {
      return payload[key];
    }
  }

  throw new Error("No notifications array found in API response.");
}
