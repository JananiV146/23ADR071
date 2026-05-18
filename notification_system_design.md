# Notification System Design

## Stage 1

The Stage 1 solution fetches notifications from the provided Notification API, filters unread notifications, ranks them, and prints the top 10 priority notifications.

### Repository structure

```text
logging_middleware/
notification_app_be/
notification_app_fe/
notification_system_design.md
.gitignore
```

### Priority approach

Priority is calculated from two signals:

1. Notification type weight:
   - Placement: highest weight
   - Result: medium weight
   - Event: lowest weight
2. Recency:
   - Newer notifications receive a higher recency score.
   - Older notifications gradually lose priority.

The score is:

```text
priorityScore = categoryWeight * 100 + recencyScore * 10
recencyScore = 1 / (1 + ageInDays)
```

This keeps the business priority order clear while still allowing newer items inside the same category to appear first.

### Efficiency

The implementation uses a min-heap of size `n` instead of sorting the entire notification list. For Stage 1, `n` is 10.

For `m` total notifications, this runs in:

```text
O(m log n)
```

Since `n` is fixed at 10, memory usage stays small even if the notification API returns many records.

### Logging middleware

The reusable logging middleware is stored in `logging_middleware/index.js`. The backend imports it and logs:

- fetch start and completion
- API response count
- ranking start and completion
- selected top notification count
- application failures

### How to run

Create a `.env` file in the `notification_app_be` folder:

```text
NOTIFICATION_API_URL=http://4.224.186.213/evaluation-service/notifications
ACCESS_TOKEN=<bearer token from the evaluation service>
LOG_LEVEL=info
TOP_N=10
```

Then run from the `FrontEnd` folder:

```bash
node notification_app_be/src/index.js
```

Or run from the `notification_app_be` folder:

```bash
node src/index.js
```
