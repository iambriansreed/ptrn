/**
 * $ npm run catalog:versions [-- <dist>]
 *
 * Writes a `/v<version>/catalog/` folder into the built site for every published @ptrn/react release, from the
 * `catalog.json` that release ships, and lists them in `/catalog/versions.json`. GitHub Pages replaces the whole site
 * on each deploy, so the deploy runs this after the build every time: the npm registry is the archive, and a release's
 * folder always holds what was published, never what `main` has since. A release without a `catalog.json` is skipped.
 *
 * Before the first release there is nothing to write, and `versions.json` stays empty.
 */
import fs from 'node:fs';
import path from 'node:path';

import { siteOrigin } from '../../packages/mcp/scripts/agent-docs';
import {
    renderCatalogFiles,
    renderVersionsFile,
    versionDir,
    VERSIONS_FILE,
} from '../../packages/mcp/scripts/catalog-files';
import { publishedCatalog, publishedReleases, REACT_PACKAGE } from '../../packages/mcp/src/core/published';

const root = path.resolve(import.meta.dirname, '../..');
const dist = path.resolve(process.argv[2] ?? path.resolve(import.meta.dirname, '../dist'));
const site = siteOrigin(root);

if (!fs.existsSync(path.resolve(dist, 'index.html'))) {
    console.error(`${dist} holds no built site. Run "npm run build:docs" first.`);
    process.exit(1);
}

const { tarballs } = await publishedReleases();
const written: string[] = [];

for (const [version, tarball] of Object.entries(tarballs)) {
    const catalog = await publishedCatalog(tarball);
    if (!catalog) {
        console.log(`${REACT_PACKAGE}@${version} ships no catalog.json, skipped`);
        continue;
    }
    for (const [file, source] of Object.entries(renderCatalogFiles({ catalog, site }, versionDir(version)))) {
        fs.mkdirSync(path.dirname(path.resolve(dist, file)), { recursive: true });
        fs.writeFileSync(path.resolve(dist, file), source);
    }
    written.push(version);
}

fs.mkdirSync(path.dirname(path.resolve(dist, VERSIONS_FILE)), { recursive: true });
fs.writeFileSync(path.resolve(dist, VERSIONS_FILE), renderVersionsFile(site, written));
console.log(
    written.length
        ? `Wrote the catalog for ${written.length} published version${written.length === 1 ? '' : 's'}: ${written.join(', ')}`
        : `No published ${REACT_PACKAGE} release ships a catalog.json yet; ${VERSIONS_FILE} lists none.`,
);
