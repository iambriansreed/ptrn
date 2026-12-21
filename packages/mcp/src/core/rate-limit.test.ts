import assert from 'node:assert/strict';
import type http from 'node:http';
import { describe, test } from 'node:test';

import { clientAddress, createRateLimiter } from './rate-limit.js';

/** A clock the test moves by hand. */
function clock(start = 0) {
    let time = start;
    return { now: () => time, advance: (ms: number) => (time += ms) };
}

describe('createRateLimiter', () => {
    test('allows a burst, then one request a second at 60 a minute', () => {
        const { now, advance } = clock();
        const limiter = createRateLimiter({ burst: 20, perMinute: 60 }, now);
        for (let i = 0; i < 20; i++) assert.equal(limiter.take('a'), 0, `request ${i + 1}`);
        assert.equal(limiter.take('a'), 1);
        advance(1000);
        assert.equal(limiter.take('a'), 0);
        assert.equal(limiter.take('a'), 1);
    });

    test('says how long to wait at a slow rate', () => {
        const { now } = clock();
        const limiter = createRateLimiter({ burst: 1, perMinute: 6 }, now);
        assert.equal(limiter.take('a'), 0);
        assert.equal(limiter.take('a'), 10);
    });

    test('refills no further than the burst', () => {
        const { now, advance } = clock();
        const limiter = createRateLimiter({ burst: 2, perMinute: 60 }, now);
        advance(60_000);
        assert.equal(limiter.take('a'), 0);
        assert.equal(limiter.take('a'), 0);
        assert.ok(limiter.take('a') > 0);
    });

    test('counts each client apart', () => {
        const { now } = clock();
        const limiter = createRateLimiter({ burst: 1 }, now);
        assert.equal(limiter.take('a'), 0);
        assert.ok(limiter.take('a') > 0);
        assert.equal(limiter.take('b'), 0);
    });

    test('forgets clients that have been idle, so memory stays flat', () => {
        const { now, advance } = clock();
        const limiter = createRateLimiter({ idle: 1000 }, now);
        limiter.take('a');
        limiter.take('b');
        assert.equal(limiter.size, 2);
        advance(1001);
        limiter.take('c');
        assert.equal(limiter.size, 1);
    });
});

describe('clientAddress', () => {
    const request = (headers: http.IncomingHttpHeaders, remoteAddress = '10.0.0.1') =>
        ({ headers, socket: { remoteAddress } }) as unknown as http.IncomingMessage;

    test("takes the edge's X-Real-IP over the socket", () => {
        assert.equal(clientAddress(request({ 'x-real-ip': ' 203.0.113.7 ' })), '203.0.113.7');
    });

    test('ignores X-Forwarded-For, which the client writes', () => {
        assert.equal(clientAddress(request({ 'x-forwarded-for': '198.51.100.1' })), '10.0.0.1');
    });

    test('falls back to the socket', () => {
        assert.equal(clientAddress(request({})), '10.0.0.1');
    });
});
