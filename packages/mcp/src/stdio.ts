#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { createServer, loadGuide, loadProjectCatalog } from './core/index.js';

// The project's own @ptrn/react release when it has one installed, so the answers match the code it imports.
const { catalog, file } = loadProjectCatalog();
console.error(`ptrn-mcp: @ptrn/react ${catalog.meta.version}, ${file ? `from ${file}` : 'built into @ptrn/mcp'}`);

const server = createServer(catalog, loadGuide());
await server.connect(new StdioServerTransport());
