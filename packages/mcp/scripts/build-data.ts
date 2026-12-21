/**
 * $ npm run build:data $ tsx scripts/build-data.ts <file> $ tsx scripts/build-data.ts --clean <file>
 *
 * Snapshots the design system metadata that already exists in this repo into `data/catalog.json`, which ships in the
 * npm package. Sources: the docs meta (components, props, usage), the icon list, and the stylesheet's CSS variables.
 *
 * With a file, writes the catalog there instead: @ptrn/react's `prepack` writes its own `catalog.json`, so every
 * release carries the data that describes it. The local MCP server reads that copy from the project's `node_modules`,
 * and the hosted server and the docs site fetch it from npm for each version. `--clean` removes the file (a
 * `postpack`). Progress goes to stderr, so `npm pack --json` output stays parseable.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildCatalog } from './catalog.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const args = process.argv.slice(2);
const target = args.find((arg) => arg !== '--clean');
const outFile = target ? path.resolve(target) : path.resolve(root, 'packages/mcp/data/catalog.json');

if (args.includes('--clean')) {
    if (target) fs.rmSync(outFile, { force: true });
} else {
    const { catalog, dropped } = buildCatalog(root);

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, JSON.stringify(catalog));
    console.error(
        `Wrote ${catalog.components.length} components, ${catalog.icons.length} icons, ${catalog.tokens.length} tokens ` +
            `(@ptrn/react ${catalog.meta.version}) to ${path.relative(process.cwd(), outFile)}`,
    );

    // A stale example is left out of the catalog, and the build fails so it is fixed rather than silently not served.
    if (dropped.length > 0) {
        console.error(`\n${dropped.length} docs examples disagree with their component's props and are not served:`);
        for (const { name, problems } of dropped) {
            console.error(`  ${name}\n${problems.map((p) => `    ${p}`).join('\n')}`);
        }
        console.error(
            "\nFix each example where it lives (the component's @example JSDoc in packages/react), or the props if they are wrong.",
        );
        process.exitCode = 1;
    }
}
