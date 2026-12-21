import type http from 'node:http';

export type RateLimitOptions = {
    /** Requests a client may send in a burst, the bucket's size. Default 20. */
    burst?: number;
    /** Requests a client may send each minute once the burst is spent, the refill rate. Default 60. */
    perMinute?: number;
    /** How long a client's bucket is kept after its last request, in milliseconds. Default 10 minutes. */
    idle?: number;
};

export type RateLimiter = {
    /**
     * Takes one request from the client's bucket. Answers `0` when the request may go ahead, or the whole seconds until
     * the client may try again.
     */
    take(client: string): number;
    /** How many clients have a bucket, for tests. */
    readonly size: number;
};

/**
 * A token bucket per client, kept in memory: each client starts with `burst` requests, earns `perMinute` back a minute,
 * and is forgotten after `idle` without a request, so memory stays flat. In memory means one count per process, so with
 * more than one replica each keeps its own and the real limit is the per-process one times the replicas.
 */
export function createRateLimiter(
    { burst = 20, perMinute = 60, idle = 10 * 60 * 1000 }: RateLimitOptions = {},
    now = Date.now,
): RateLimiter {
    const perMs = perMinute / 60_000;
    const buckets = new Map<string, { tokens: number; at: number }>();
    let swept = now();

    const sweep = (time: number) => {
        if (time - swept < idle) return;
        swept = time;
        for (const [client, bucket] of buckets) if (time - bucket.at > idle) buckets.delete(client);
    };

    return {
        take(client) {
            const time = now();
            sweep(time);
            const bucket = buckets.get(client) ?? { tokens: burst, at: time };
            bucket.tokens = Math.min(burst, bucket.tokens + (time - bucket.at) * perMs);
            bucket.at = time;
            buckets.set(client, bucket);
            if (bucket.tokens >= 1) {
                bucket.tokens -= 1;
                return 0;
            }
            return Math.max(1, Math.ceil((1 - bucket.tokens) / perMs / 1000));
        },
        get size() {
            return buckets.size;
        },
    };
}

/**
 * The address a request came from. Behind Railway's edge the socket is the proxy, so the `X-Real-IP` header the edge
 * sets comes first, then the socket. `X-Forwarded-For` is left alone, since its first entry is whatever the client
 * wrote.
 */
export function clientAddress(request: http.IncomingMessage): string {
    const realIp = request.headers['x-real-ip'];
    return (Array.isArray(realIp) ? realIp[0] : realIp)?.trim() || request.socket.remoteAddress || 'unknown';
}
