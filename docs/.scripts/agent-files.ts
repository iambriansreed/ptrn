// cspell:words llms
/**
 * Serves the files coding agents read to learn ptrn: `/llms.txt` and `/DESIGN.md` at the site root, and the catalog as
 * JSON under `/catalog/` (`/catalog/index.json` first), for an agent that can fetch a page but cannot run the MCP
 * server.
 *
 * All of them are rendered from what the MCP server serves (`packages/mcp/scripts/agent-docs.ts` and
 * `catalog-files.ts`: the component catalog, the consumer guide, the server's tools and the validator's rules), so the
 * site, the server and the packages cannot describe different systems. A build writes them into `dist`; the dev server
 * renders them on each request.
 *
 * `/catalog/versions.json` is written empty here: the deploy fills it, and adds a `/v<version>/catalog/` folder for
 * each published release (`catalog-versions.ts`).
 */
import path from 'path';

import { Plugin } from 'vite';

import { AgentDocsInput, loadAgentDocsInput, renderAgentDoc } from '../../packages/mcp/scripts/agent-docs';
import {
    CATALOG_DIR,
    renderCatalogFiles,
    renderVersionsFile,
    VERSIONS_FILE,
} from '../../packages/mcp/scripts/catalog-files';

function catalogFiles(input: AgentDocsInput): Record<string, string> {
    return { ...renderCatalogFiles(input), [VERSIONS_FILE]: renderVersionsFile(input.site, []) };
}

const FILES: Record<string, string> = {
    'llms.txt': 'text/plain; charset=utf-8',
    'DESIGN.md': 'text/markdown; charset=utf-8',
};

const root = path.resolve(__dirname, '../..');

export function agentFiles(): Plugin {
    return {
        name: 'ptrn-agent-files',
        async generateBundle() {
            const input = await loadAgentDocsInput(root);
            for (const fileName of Object.keys(FILES)) {
                this.emitFile({ type: 'asset', fileName, source: renderAgentDoc(fileName, input) });
            }
            for (const [fileName, source] of Object.entries(catalogFiles(input))) {
                this.emitFile({ type: 'asset', fileName, source });
            }
        },
        configureServer(server) {
            server.middlewares.use((request, response, next) => {
                const fileName = request.url?.split('?')[0].replace(/^\//, '') ?? '';
                const catalogFile = fileName.startsWith(`${CATALOG_DIR}/`);
                if (!(fileName in FILES) && !catalogFile) return next();
                loadAgentDocsInput(root)
                    .then((input) => {
                        if (!catalogFile) {
                            response.setHeader('Content-Type', FILES[fileName]);
                            response.end(renderAgentDoc(fileName, input));
                            return;
                        }
                        const source = catalogFiles(input)[fileName];
                        if (source === undefined) return next();
                        response.setHeader('Content-Type', 'application/json; charset=utf-8');
                        response.end(source);
                    })
                    .catch(next);
            });
        },
    };
}
