const CATEGORY_WEIGHT = {
  placement: 3,
  placements: 3,
  result: 2,
  results: 2,
  event: 1,
  events: 1,
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function getTopUnreadNotifications(notifications, topN = 10, now = new Date()) {
  const heap = new MinHeap((a, b) => a.priorityScore - b.priorityScore);

  for (const rawNotification of notifications) {
    const normalized = normalizeNotification(rawNotification, now);

    if (!normalized.isUnread) {
      continue;
    }

    heap.push(normalized);
    if (heap.size() > topN) {
      heap.pop();
    }
  }

  return heap.toArray().sort((a, b) => b.priorityScore - a.priorityScore);
}

function normalizeNotification(notification, now) {
  const type = String(
    notification.type ??
      notification.category ??
      notification.notificationType ??
      notification.eventType ??
      ""
  ).toLowerCase();

  const categoryWeight =
    CATEGORY_WEIGHT[type] ??
    Number.parseFloat(notification.weight ?? notification.priorityWeight ?? "1") ??
    1;

  const timestampValue =
    notification.timestamp ??
    notification.createdAt ??
    notification.created_at ??
    notification.date ??
    notification.time;

  const createdAt = timestampValue ? new Date(timestampValue) : new Date(0);
  const ageDays = Number.isNaN(createdAt.getTime())
    ? Number.MAX_SAFE_INTEGER
    : Math.max(0, (now.getTime() - createdAt.getTime()) / DAY_MS);

  const recencyScore = 1 / (1 + ageDays);
  const priorityScore = Number((categoryWeight * 100 + recencyScore * 10).toFixed(6));

  return {
    id: notification.id ?? notification.notificationId ?? notification._id ?? "unknown",
    title: notification.title ?? notification.subject ?? "Untitled notification",
    message: notification.message ?? notification.description ?? notification.body ?? "",
    type: type || "general",
    createdAt: Number.isNaN(createdAt.getTime()) ? null : createdAt.toISOString(),
    categoryWeight,
    recencyScore: Number(recencyScore.toFixed(6)),
    priorityScore,
    isUnread: isUnread(notification),
    original: notification,
  };
}

function isUnread(notification) {
  if (typeof notification.isRead === "boolean") {
    return !notification.isRead;
  }

  if (typeof notification.read === "boolean") {
    return !notification.read;
  }

  if (typeof notification.seen === "boolean") {
    return !notification.seen;
  }

  const status = String(notification.status ?? "").toLowerCase();
  return status !== "read" && status !== "seen" && status !== "archived";
}

class MinHeap {
  constructor(compare) {
    this.compare = compare;
    this.items = [];
  }

  size() {
    return this.items.length;
  }

  push(item) {
    this.items.push(item);
    this.bubbleUp(this.items.length - 1);
  }

  pop() {
    if (this.items.length === 0) {
      return undefined;
    }

    const root = this.items[0];
    const last = this.items.pop();

    if (this.items.length > 0) {
      this.items[0] = last;
      this.bubbleDown(0);
    }

    return root;
  }

  toArray() {
    return [...this.items];
  }

  bubbleUp(index) {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.compare(this.items[index], this.items[parentIndex]) >= 0) {
        break;
      }

      this.swap(index, parentIndex);
      index = parentIndex;
    }
  }

  bubbleDown(index) {
    while (true) {
      const leftIndex = index * 2 + 1;
      const rightIndex = index * 2 + 2;
      let smallestIndex = index;

      if (
        leftIndex < this.items.length &&
        this.compare(this.items[leftIndex], this.items[smallestIndex]) < 0
      ) {
        smallestIndex = leftIndex;
      }

      if (
        rightIndex < this.items.length &&
        this.compare(this.items[rightIndex], this.items[smallestIndex]) < 0
      ) {
        smallestIndex = rightIndex;
      }

      if (smallestIndex === index) {
        break;
      }

      this.swap(index, smallestIndex);
      index = smallestIndex;
    }
  }

  swap(firstIndex, secondIndex) {
    const temp = this.items[firstIndex];
    this.items[firstIndex] = this.items[secondIndex];
    this.items[secondIndex] = temp;
  }
}
