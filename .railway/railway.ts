/**
 * Railway Infrastructure as Code for the hosted MCP server (https://mcp.ptrn.iambrian.com). The server is
 * `packages/mcp/src/http.ts`.
 *
 * A partial: this repository declares the one service and leaves the rest of the Railway project alone. Preview with
 * `railway config plan`, apply with `railway config apply`. See https://docs.railway.com/infrastructure-as-code.
 */
import { defineRailway, github, project, service } from 'railway/iac';

/** The service's name in Railway. It must match the existing service, or `railway config plan` proposes a new one. */
export const partial = 'ptrn-mcp';

export default defineRailway(() => {
    const mcp = service(partial, {
        // Left out, applying this file disconnects the service from the repository.
        source: github('iambriansreed/ptrn', { branch: 'main' }),
        // The repository root, since the build needs the whole npm workspace.
        build: {
            builder: 'RAILPACK',
            buildCommand: 'npm run build && npm run build --workspace @ptrn/mcp',
            // Only the server's own code redeploys it, so pushes elsewhere in the repo don't recycle it. Catalogs come
            // from npm, so a React release needs no redeploy.
            watchPatterns: ['packages/mcp/**', '.railway/**'],
        },
        deploy: {
            startCommand: 'node packages/mcp/dist/http.js',
            healthcheckPath: '/health',
            // Fail a deploy that cannot start in 30 s instead of waiting Railway's default.
            healthcheckTimeout: 30,
            restartPolicyType: 'ON_FAILURE',
            // Stop a crash loop instead of restarting forever.
            restartPolicyMaxRetries: 10,
            // One replica, always on: the rate limit and the catalog cache live in memory, and a cold start would
            // slow the first call after every idle spell.
            numReplicas: 1,
            sleepApplication: false,
            // Validation runs on Node's one thread, so a second vCPU would sit idle. The memory cap turns a leak into
            // a restart instead of a bill.
            limitOverride: { containers: { cpu: 1, memoryBytes: 512 * 1024 * 1024 } },
        },
    });

    return project('ptrn', { resources: [mcp] });
});
