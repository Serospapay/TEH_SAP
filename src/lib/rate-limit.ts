/** Вікно та ліміт для createOrder (анти-спам). */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 3;

/** Періодичне очищення «мертвих» ключів Map (запобігання витоку пам’яті). */
const PRUNE_ALL_EVERY = 200;

type Store = Map<string, number[]>;

const globalForRateLimit = globalThis as typeof globalThis & {
  __orderCreateRateLimitStore?: Store;
  __orderCreateRateLimitOps?: number;
};

function getStore(): Store {
  if (!globalForRateLimit.__orderCreateRateLimitStore) {
    globalForRateLimit.__orderCreateRateLimitStore = new Map();
  }
  return globalForRateLimit.__orderCreateRateLimitStore;
}

function getOpCount(): { n: number; bump: () => void } {
  if (globalForRateLimit.__orderCreateRateLimitOps === undefined) {
    globalForRateLimit.__orderCreateRateLimitOps = 0;
  }
  return {
    get n() {
      return globalForRateLimit.__orderCreateRateLimitOps ?? 0;
    },
    bump: () => {
      globalForRateLimit.__orderCreateRateLimitOps =
        (globalForRateLimit.__orderCreateRateLimitOps ?? 0) + 1;
    },
  };
}

function pruneTimestamps(timestamps: number[], now: number): number[] {
  const cutoff = now - WINDOW_MS;
  return timestamps.filter((t) => t >= cutoff);
}

/**
 * Видаляє IP, у яких немає жодної події у вікні, та старі мітки.
 */
function pruneAllStaleEntries(store: Store, now: number): void {
  const cutoff = now - WINDOW_MS;
  for (const [ip, timestamps] of store.entries()) {
    const kept = timestamps.filter((t) => t >= cutoff);
    if (kept.length === 0) {
      store.delete(ip);
    } else if (kept.length !== timestamps.length) {
      store.set(ip, kept);
    }
  }
}

/**
 * Реєструє спробу оформлення замовлення з цього IP.
 * Якщо за останні 15 хвилин уже було MAX_REQUESTS_PER_WINDOW успішних проходів — відмова.
 * Повертає ok: false до підключення до БД.
 */
export function consumeOrderCreateSlot(clientIp: string): boolean {
  const store = getStore();
  const now = Date.now();
  const key = clientIp.trim() !== "" ? clientIp.trim() : "__unknown__";

  let timestamps = store.get(key) ?? [];
  timestamps = pruneTimestamps(timestamps, now);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    store.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  store.set(key, timestamps);

  const ops = getOpCount();
  ops.bump();
  if (ops.n % PRUNE_ALL_EVERY === 0) {
    pruneAllStaleEntries(store, now);
  }

  return true;
}

export function getOrderRateLimitWindowMs(): number {
  return WINDOW_MS;
}

export function getOrderRateLimitMax(): number {
  return MAX_REQUESTS_PER_WINDOW;
}

/* --- Трекінг замовлень (публічний пошук) --- */

const TRACK_WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACK_LOOKUPS_PER_WINDOW = 30;
const PRUNE_TRACK_EVERY = 200;

type TrackStore = Map<string, number[]>;

const globalForTrackLimit = globalThis as typeof globalThis & {
  __trackLookupRateLimitStore?: TrackStore;
  __trackLookupRateLimitOps?: number;
};

function getTrackStore(): TrackStore {
  if (!globalForTrackLimit.__trackLookupRateLimitStore) {
    globalForTrackLimit.__trackLookupRateLimitStore = new Map();
  }
  return globalForTrackLimit.__trackLookupRateLimitStore;
}

function getTrackOpCount(): { n: number; bump: () => void } {
  if (globalForTrackLimit.__trackLookupRateLimitOps === undefined) {
    globalForTrackLimit.__trackLookupRateLimitOps = 0;
  }
  return {
    get n() {
      return globalForTrackLimit.__trackLookupRateLimitOps ?? 0;
    },
    bump: () => {
      globalForTrackLimit.__trackLookupRateLimitOps =
        (globalForTrackLimit.__trackLookupRateLimitOps ?? 0) + 1;
    },
  };
}

function pruneTrackTimestamps(timestamps: number[], now: number): number[] {
  const cutoff = now - TRACK_WINDOW_MS;
  return timestamps.filter((t) => t >= cutoff);
}

function pruneAllTrackStale(store: TrackStore, now: number): void {
  const cutoff = now - TRACK_WINDOW_MS;
  for (const [ip, timestamps] of store.entries()) {
    const kept = timestamps.filter((t) => t >= cutoff);
    if (kept.length === 0) {
      store.delete(ip);
    } else if (kept.length !== timestamps.length) {
      store.set(ip, kept);
    }
  }
}

/**
 * Обмежує кількість запитів на відстеження з одного IP (анти-брутфорс).
 */
export function consumeTrackLookupSlot(clientIp: string): boolean {
  const store = getTrackStore();
  const now = Date.now();
  const key = clientIp.trim() !== "" ? clientIp.trim() : "__unknown__";

  let timestamps = store.get(key) ?? [];
  timestamps = pruneTrackTimestamps(timestamps, now);

  if (timestamps.length >= MAX_TRACK_LOOKUPS_PER_WINDOW) {
    store.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  store.set(key, timestamps);

  const ops = getTrackOpCount();
  ops.bump();
  if (ops.n % PRUNE_TRACK_EVERY === 0) {
    pruneAllTrackStale(store, now);
  }

  return true;
}
