import {readFileSync, existsSync} from "node:fs";
import {resolve} from "node:path";

function loadDotEnv() {
  const envPath = resolve(process.cwd(), ".env");

  if (!existsSync(envPath)) {
    return;
  }

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }

    const [key, ...valueParts] = trimmed.split("=");
    const value = valueParts.join("=").trim().replace(/^["']|["']$/g, "");
    if (!process.env[key.trim()]) {
      process.env[key.trim()] = value;
    }
  }
}

loadDotEnv();

export const config = {
  notificationApiUrl:
    process.env.NOTIFICATION_API_URL ??
    "http://4.224.186.213/evaluation-service/notifications",
  accessToken: process.env.ACCESS_TOKEN,
  logLevel: process.env.LOG_LEVEL ?? "info",
  topN: Number.parseInt(process.env.TOP_N ?? "10", 10),
};
