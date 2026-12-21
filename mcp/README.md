# Hosted MCP server

The `@ptrn/mcp` tools over the web, for assistants that take an address instead of a command. It runs on Railway at `https://mcp.ptrn.iambrian.com`. The server itself is `packages/mcp/src/core/http.ts`; this folder holds its deployment.

```bash
claude mcp add --transport http ptrn https://mcp.ptrn.iambrian.com/mcp
```

| Path              | Serves                                                                       |
| ----------------- | ---------------------------------------------------------------------------- |
| `/mcp`            | The latest published `@ptrn/react` release.                                  |
| `/v<version>/mcp` | One release, `/v0.0.2/mcp`, so a project can match the version it installed. |
| `/health`         | `ok`, for Railway's health check.                                            |

## Limits

The hosted server is shared, so it caps what one caller can ask of it. The `npx @ptrn/mcp` server runs on your machine and has no rate limit; the size caps apply to both.

| Limit                     | Value                       | Past it                                       |
| ------------------------- | --------------------------- | --------------------------------------------- |
| Requests from one address | 60 a minute, bursts of 20   | 429 with `Retry-After`                        |
| Request body              | 256 KiB                     | 413                                           |
| `validate_code` code      | 100,000 characters          | A tool error that names the limit             |
| Issues in one result      | 200                         | `truncated: true` and `total`; fix and re-run |
| Request time              | 30 s (10 s for the headers) | The connection is closed                      |

Each version's data is the `catalog.json` that release ships on npm, fetched once and kept in memory, so the server never needs a redeploy for a new release. Before the first release, `/mcp` serves the catalog built into `@ptrn/mcp`. Everything it serves is public, so it has no sign-in.

## Deploy

The service is declared in [`.railway/railway.ts`](../.railway/railway.ts), Railway's Infrastructure as Code: build and start commands, the health check, the restart policy, one always-on replica, and 1 vCPU / 512 MB. Preview a change with `railway config plan` and apply it with `railway config apply`, from the repository root with the Railway CLI linked to the project.

To set the service up from scratch:

1. In Railway, create a service from this GitHub repository, with the root directory left at the repository root (the build needs the workspace). Name it `ptrn-mcp`, the name `.railway/railway.ts` declares.
2. Run `railway config apply` to give it the declared settings.
3. Under Networking, add the custom domain `mcp.ptrn.iambrian.com`, and add the `CNAME` record Railway shows at the DNS provider for `iambrian.com`.

Railway sets `PORT`; the server listens on it.

Railway redeploys only for changes under `packages/mcp/` or `.railway/`, so pushes that touch only other packages or the docs leave the server running.

## Run it locally

```bash
npm run build --workspace @ptrn/mcp
PORT=8090 node packages/mcp/dist/http.js
```

Then point a client at `http://localhost:8090/mcp`.
