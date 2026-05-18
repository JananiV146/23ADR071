const levelRank = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export function createLogger({ level = "info", service = "campus-notifications" } = {}) {
  const configuredRank = levelRank[level] ?? levelRank.info;

  function write(entry) {
    const entryRank = levelRank[entry.level] ?? levelRank.info;
    if (entryRank < configuredRank) {
      return;
    }

    const payload = {
      timestamp: new Date().toISOString(),
      service,
      ...entry,
    };

    console.log(JSON.stringify(payload));
  }

  return {
    debug(message, details = {}) {
      write({ level: "debug", message, details });
    },
    info(message, details = {}) {
      write({ level: "info", message, details });
    },
    warn(message, details = {}) {
      write({ level: "warn", message, details });
    },
    error(message, details = {}) {
      write({ level: "error", message, details });
    },
    async around(operationName, operation) {
      const startedAt = Date.now();
      write({ level: "info", message: `${operationName}:started` });

      try {
        const result = await operation();
        write({
          level: "info",
          message: `${operationName}:completed`,
          details: { durationMs: Date.now() - startedAt },
        });
        return result;
      } catch (error) {
        write({
          level: "error",
          message: `${operationName}:failed`,
          details: {
            durationMs: Date.now() - startedAt,
            error: error.message,
          },
        });
        throw error;
      }
    },
  };
}
