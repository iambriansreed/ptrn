import http from 'node:http';

import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

import { publishedCatalog, publishedReleases, REACT_PACKAGE, type Releases } from './published.js';
import { clientAddress, createRateLimiter, type RateLimitOptions } from './rate-limit.js';
import { createServer } from './server.js';
import type { Catalog } from './types.js';

/**
 * The catalog for a version, or for the latest release when `version` is undefined. Resolves `undefined` for a version
 * that was never published or ships no catalog.
 */
export type CatalogSource = (version?: string) => Promise<Catalog | undefined>;

/** How long the list of published versions is trusted before the registry is asked again. */
const RELEASES_TTL = 5 * 60 * 1000;

/**
 * Catalogs from the npm registry: each published @ptrn/react release's own `catalog.json`, fetched once and kept. The
 * latest is the `latest` dist-tag. Until a release ships a catalog (before the first one), the latest is `fallback`,
 * the catalog this package was built with.
 */
export function registryCatalogs(fallback: Catalog, fetcher: typeof fetch = fetch, now = Date.now): CatalogSource {
    let releases: { at: number; value: Promise<Releases> } | undefined;
    const catalogs = new Map<string, Promise<Catalog | undefined>>();

    const currentReleases = () => {
        if (!releases || now() - releases.at > RELEASES_TTL) {
            const value = publishedReleases(fetcher);
            // A failed lookup is not kept, so the next request asks again.
            value.catch(() => (releases = undefined));
            releases = { at: now(), value };
        }
        return releases.value;
    };

    const catalogOf = (version: string, tarball: string) => {
        let catalog = catalogs.get(version);
        if (!catalog) {
            catalog = publishedCatalog(tarball, fetcher);
            catalog.catch(() => catalogs.delete(version));
            catalogs.set(version, catalog);
        }
        return catalog;
    };

    return async (version) => {
        const { latest, tarballs } = await currentReleases();
        const wanted = version ?? latest;
        const tarball = wanted ? tarballs[wanted] : undefined;
        const catalog = wanted && tarball ? await catalogOf(wanted, tarball) : undefined;
        return catalog ?? (version ? undefined : fallback);
    };
}

/**
 * The largest request body the endpoint reads, 256 KiB: a `validate_code` call at its 100,000 character cap after JSON
 * escaping, with room for the envelope. The SDK answers 413 past it, and refuses a larger `Content-Length` before
 * reading. It also bounds a JSON-RPC batch, since the whole batch shares it.
 */
export const MAX_REQUEST_BODY_SIZE = 256 * 1024;

/** `/mcp` for the latest release, `/v<version>/mcp` for one release. */
const MCP_PATH = /^\/(?:v(\d[^/]*)\/)?mcp\/?$/;

const CORS_HEADERS = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id',
};

/**
 * The hosted server: the MCP tools over the protocol's Streamable HTTP transport, for assistants that take a web
 * address instead of a command. Stateless: every request gets a fresh server and transport, so any instance can answer
 * any request and nothing is kept between calls but the catalogs. Everything it serves is public, so it needs no
 * sign-in.
 *
 * - `POST /mcp` serves the latest release, `POST /v<version>/mcp` one release (`/v0.0.2/mcp`), so a project can pin the
 *   version it installed. A version with no catalog answers 404.
 * - `GET /health` answers `ok`, for the host's health check.
 *
 * MCP requests are rate limited per client address (`rateLimit`, 60 a minute with bursts of 20 by default, `false` for
 * none) and answer 429 with `Retry-After` past it. The health check and CORS preflights are not counted.
 */
export function createHttpServer({
    catalogs,
    guide,
    rateLimit = {},
}: {
    catalogs: CatalogSource;
    guide: string;
    rateLimit?: RateLimitOptions | false;
}): http.Server {
    const limiter = rateLimit === false ? undefined : createRateLimiter(rateLimit);
    return http.createServer((request, response) => {
        const url = new URL(request.url ?? '/', 'http://localhost');
        const text = (status: number, body: string, headers: Record<string, string> = {}) => {
            response.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', ...CORS_HEADERS, ...headers });
            response.end(body);
        };

        if (url.pathname === '/health') return text(200, 'ok');

        const match = MCP_PATH.exec(url.pathname);
        if (!match) return text(404, 'Not found. The MCP endpoint is /mcp, or /v<version>/mcp for one release.');
        if (request.method === 'OPTIONS') {
            response.writeHead(204, CORS_HEADERS);
            return response.end();
        }
        // Stateless, so there is no stream to open (GET) or session to end (DELETE).
        if (request.method !== 'POST')
            return text(405, 'Method not allowed. Send MCP requests with POST.', { allow: 'POST' });

        const retryAfter = limiter?.take(clientAddress(request)) ?? 0;
        if (retryAfter > 0) {
            return text(
                429,
                `Too many requests from this address. Try again in ${retryAfter} s, or run \`npx @ptrn/mcp\` for no limit.`,
                { 'retry-after': String(retryAfter) },
            );
        }

        const version = match[1];
        catalogs(version)
            .then(async (catalog) => {
                if (!catalog) {
                    return text(404, `${REACT_PACKAGE}@${version} is not published, or ships no catalog.`);
                }
                for (const [name, value] of Object.entries(CORS_HEADERS)) response.setHeader(name, value);
                const server = createServer(catalog, guide);
                const transport = new StreamableHTTPServerTransport({
                    sessionIdGenerator: undefined,
                    enableJsonResponse: true,
                    maxRequestBodySize: MAX_REQUEST_BODY_SIZE,
                });
                response.on('close', () => {
                    void transport.close();
                    void server.close();
                });
                await server.connect(transport);
                await transport.handleRequest(request, response);
            })
            .catch((error: unknown) => {
                console.error(`ptrn-mcp: ${error instanceof Error ? error.message : String(error)}`);
                if (!response.headersSent) text(502, 'The design system data could not be loaded. Try again shortly.');
                else response.end();
            });
    });
}
