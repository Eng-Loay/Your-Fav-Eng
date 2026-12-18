import { Redis } from '@upstash/redis';
import IORedis from 'ioredis';

let restClient: Redis | null = null;
let subscriber: IORedis | null = null;
const handlers = new Map<string, Set<(payload: unknown) => void>>();

export function getRedisProtocolUrl(): string | null {
  if (process.env.REDIS_URL) return process.env.REDIS_URL;
  if (process.env.UPSTASH_REDIS_URL) return process.env.UPSTASH_REDIS_URL;
  const rest = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!rest || !token) return null;
  try {
    const host = new URL(rest).host;
    return `rediss://default:${encodeURIComponent(token)}@${host}:6379`;
  } catch {
    return null;
  }
}

export function hasRedisRest(): boolean {
  return Boolean(
    (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) ||
      (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN)
  );
}

export function getRedis(): Redis {
  if (restClient) return restClient;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    throw new Error('Upstash Redis REST credentials are not configured');
  }
  restClient = new Redis({ url, token });
  return restClient;
}

export function tryGetRedis(): Redis | null {
  try {
    if (!hasRedisRest()) return null;
    return getRedis();
  } catch {
    return null;
  }
}

// Unique per process: lets an instance recognise (and skip) its own messages when they
// come back through Redis, since it has already delivered them locally.
const INSTANCE_ID = `${process.pid}-${Math.random().toString(36).slice(2, 10)}`;

function deliverLocally(channel: string, payload: unknown): void {
  const set = handlers.get(channel);
  if (!set) return;
  for (const handler of set) {
    try {
      handler(payload);
    } catch (err) {
      console.error('[realtime] handler failed', (err as Error)?.message);
    }
  }
}

/**
 * Deliver to sockets on this instance immediately, then relay through Redis so other
 * instances can deliver to theirs. Never throws: a Redis hiccup must not crash the
 * process (which would drop every live socket) or stop local players getting updates.
 */
export async function publishChannel(channel: string, payload: unknown): Promise<void> {
  deliverLocally(channel, payload);
  const rest = tryGetRedis();
  if (!rest) return;
  try {
    await rest.publish(channel, JSON.stringify({ __origin: INSTANCE_ID, payload }));
  } catch (err) {
    console.error('[redis-pub]', (err as Error)?.message);
  }
}

export function subscribeChannel(channel: string, handler: (payload: unknown) => void): void {
  let set = handlers.get(channel);
  if (!set) {
    set = new Set();
    handlers.set(channel, set);
  }
  set.add(handler);
  if (subscriber) {
    void subscriber.subscribe(channel);
    return;
  }
  void ensureSubscriber();
}

async function ensureSubscriber(): Promise<void> {
  if (subscriber) return;
  const url = getRedisProtocolUrl();
  if (!url) return;

  subscriber = new IORedis(url, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    tls: {},
    lazyConnect: false,
  });

  const channels = [...handlers.keys()];
  if (channels.length > 0) {
    await subscriber.subscribe(...channels);
  }

  subscriber.on('message', (channel, message) => {
    const set = handlers.get(channel);
    if (!set) return;
    let parsed: any = message;
    try {
      parsed = JSON.parse(message);
    } catch {
      // keep raw string
    }
    if (parsed && typeof parsed === 'object' && '__origin' in parsed) {
      // Already delivered locally by publishChannel on this instance.
      if (parsed.__origin === INSTANCE_ID) return;
      parsed = parsed.payload;
    }
    deliverLocally(channel, parsed);
  });

  subscriber.on('error', (err) => {
    console.error('[redis-sub]', err.message);
  });
}

export const REDIS_CHANNELS = {
  messages: 'lms:messages',
  games: 'lms:games',
} as const;
