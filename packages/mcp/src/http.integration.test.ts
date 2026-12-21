import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, describe, test } from 'node:test';

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

import { createHttpServer, MAX_REQUEST_BODY_SIZE, type CatalogSource } from './core/http.js';
import { MAX_CODE_LENGTH } from './core/server.js';
import { loadGuide } from './core/catalog.js';
import { fixture } from './core/fixture.js';

type TextResult = { content: { type: string; text: string }[] };

/** The latest release is 2.0.0; 1.2.3 is an older one; anything else was never published. */
const catalogs: CatalogSource = async (version) => {
    if (version === undefined || version === '2.0.0')
        return { ...fixture, meta: { ...fixture.meta, version: '2.0.0' } };
    return version === '1.2.3' ? fixture : undefined;
};

const MCP_HEADERS = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
const toolsList = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });

/** Starts `server` on a free port for the suite and stops it after, and answers its origin. */
function serve(server: Server) {
    const address = { origin: '' };
    before(async () => {
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        address.origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });
    after(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
    return address;
}

describe('src/http.integration.test.ts - the hosted server over HTTP', () => {
    const server = createHttpServer({ catalogs, guide: loadGuide(), rateLimit: false });
    const address = serve(server);
    let origin: string;
    before(() => (origin = address.origin));

    async function connect(path: string) {
        const client = new Client({ name: 'test', version: '0.0.0' });
        await client.connect(new StreamableHTTPClientTransport(new URL(path, origin)));
        return client;
    }

    async function call(client: Client, name: string, args: Record<string, unknown> = {}) {
        const result = (await client.callTool({ name, arguments: args })) as TextResult;
        return JSON.parse(result.content[0].text);
    }

    test('/mcp serves every tool from the latest release', async () => {
        const client = await connect('/mcp');
        try {
            assert.equal((await client.listTools()).tools.length, 7);
            const { version, component } = await call(client, 'get_component', { name: 'Button' });
            assert.equal(version, '2.0.0');
            assert.equal(component.import, '@ptrn/react/Button');
        } finally {
            await client.close();
        }
    });

    test('/v<version>/mcp serves that release', async () => {
        const client = await connect('/v1.2.3/mcp');
        try {
            assert.equal((await call(client, 'list_components')).version, '1.2.3');
        } finally {
            await client.close();
        }
    });

    test('a version that was never published answers 404', async () => {
        const response = await fetch(`${origin}/v9.9.9/mcp`, {
            method: 'POST',
            headers: MCP_HEADERS,
            body: toolsList,
        });
        assert.equal(response.status, 404);
        assert.match(await response.text(), /@ptrn\/react@9\.9\.9 is not published/);
    });

    test('answers the health check, refuses GET on the endpoint, and allows browsers to call it', async () => {
        const health = await fetch(`${origin}/health`);
        assert.equal(await health.text(), 'ok');

        const get = await fetch(`${origin}/mcp`);
        assert.equal(get.status, 405);
        assert.equal(get.headers.get('allow'), 'POST');

        const preflight = await fetch(`${origin}/mcp`, { method: 'OPTIONS' });
        assert.equal(preflight.status, 204);
        assert.equal(preflight.headers.get('access-control-allow-origin'), '*');

        assert.equal((await fetch(`${origin}/nope`)).status, 404);
    });
    test('refuses a body over the size cap with 413, before running anything', async () => {
        const response = await fetch(`${origin}/mcp`, {
            method: 'POST',
            headers: MCP_HEADERS,
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'tools/call',
                params: { name: 'validate_code', arguments: { code: 'x'.repeat(MAX_REQUEST_BODY_SIZE) } },
            }),
        });
        assert.equal(response.status, 413);
    });

    test('refuses code over the length cap with a schema error that names the limit', async () => {
        const client = await connect('/mcp');
        try {
            const result = (await client.callTool({
                name: 'validate_code',
                arguments: { code: 'x'.repeat(MAX_CODE_LENGTH + 1) },
            })) as TextResult & { isError?: boolean };
            assert.equal(result.isError, true);
            assert.match(result.content[0].text, /100000|100,000|too_big|too big/i);
        } finally {
            await client.close();
        }
    });

    test('accepts code right at the length cap', async () => {
        const client = await connect('/mcp');
        try {
            const result = await call(client, 'validate_code', { code: 'x'.repeat(MAX_CODE_LENGTH) });
            assert.equal(typeof result.ok, 'boolean');
        } finally {
            await client.close();
        }
    });
});

describe('src/http.integration.test.ts - the rate limit', () => {
    const server = createHttpServer({ catalogs, guide: loadGuide(), rateLimit: { burst: 2, perMinute: 1 } });
    const address = serve(server);

    const post = (headers: Record<string, string> = {}) =>
        fetch(`${address.origin}/mcp`, { method: 'POST', headers: { ...MCP_HEADERS, ...headers }, body: toolsList });

    test('answers 429 with Retry-After past the limit, counting each address apart', async () => {
        const client = { 'x-real-ip': '203.0.113.1' };
        assert.equal((await post(client)).status, 200);
        assert.equal((await post(client)).status, 200);

        const limited = await post(client);
        assert.equal(limited.status, 429);
        assert.equal(limited.headers.get('retry-after'), '60');
        assert.equal(limited.headers.get('access-control-allow-origin'), '*');
        assert.match(await limited.text(), /npx @ptrn\/mcp/);

        assert.equal((await post({ 'x-real-ip': '203.0.113.2' })).status, 200);
    });

    test('does not count the health check or CORS preflights', async () => {
        const client = { 'x-real-ip': '203.0.113.3' };
        for (let i = 0; i < 5; i++) {
            assert.equal((await fetch(`${address.origin}/health`, { headers: client })).status, 200);
            const preflight = await fetch(`${address.origin}/mcp`, { method: 'OPTIONS', headers: client });
            assert.equal(preflight.status, 204);
        }
        assert.equal((await post(client)).status, 200);
    });
});

describe('src/http.integration.test.ts - a registry failure', () => {
    const server = createHttpServer({
        catalogs: () => Promise.reject(new Error('The operation was aborted due to timeout')),
        guide: loadGuide(),
        rateLimit: false,
    });
    const address = serve(server);

    test('answers 502 when the catalog cannot be loaded, such as after a registry timeout', async (t) => {
        t.mock.method(console, 'error', () => {});
        const response = await fetch(`${address.origin}/mcp`, {
            method: 'POST',
            headers: MCP_HEADERS,
            body: toolsList,
        });
        assert.equal(response.status, 502);
    });
});
