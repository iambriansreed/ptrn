import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { REACT_PACKAGE } from './published.js';
import type { Catalog } from './types.js';

/** The package root, two levels up from both `src/core` and `dist/core`. */
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The catalog this package was built with (`data/catalog.json`). */
export function loadCatalog(): Catalog {
    const file = path.resolve(packageRoot, 'data/catalog.json');
    if (!fs.existsSync(file)) {
        throw new Error(`Design system data not found at ${file}. Run "npm run build:data" in packages/mcp.`);
    }
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as Catalog;
}

/**
 * The `catalog.json` of the @ptrn/react a project has installed, found the way Node finds the package: in each
 * `node_modules` from `cwd` up. `undefined` when the project has not installed it, or has a release that ships none.
 */
export function installedCatalogFile(cwd: string): string | undefined {
    for (let dir = path.resolve(cwd); ; dir = path.dirname(dir)) {
        const file = path.join(dir, 'node_modules', REACT_PACKAGE, 'catalog.json');
        if (fs.existsSync(file)) return file;
        if (path.dirname(dir) === dir) return undefined;
    }
}

/**
 * The catalog for the project the server runs in: the one its installed @ptrn/react ships, so the server describes the
 * version the project uses whatever version of this package runs it; otherwise the one this package was built with, for
 * a project that has not installed @ptrn/react yet.
 */
export function loadProjectCatalog(cwd = process.cwd()): { catalog: Catalog; file?: string } {
    const file = installedCatalogFile(cwd);
    if (!file) return { catalog: loadCatalog() };
    return { catalog: JSON.parse(fs.readFileSync(file, 'utf-8')) as Catalog, file };
}

export function loadGuide(): string {
    return fs.readFileSync(path.resolve(packageRoot, 'guide.md'), 'utf-8');
}
