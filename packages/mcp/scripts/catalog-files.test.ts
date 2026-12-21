import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { fixture } from '../src/core/fixture.js';
import type { Catalog } from '../src/core/types.js';
import {
    type CatalogIndex,
    type CatalogVersions,
    compareVersions,
    renderCatalogFiles,
    renderVersionsFile,
    versionDir,
} from './catalog-files.js';

const site = 'https://example.test';
const catalog: Catalog = {
    ...fixture,
    components: fixture.components.map((component) =>
        component.name === 'Button'
            ? {
                  ...component,
                  description: 'A clickable component.\n\nUse it for actions.',
                  // Longer than get_component's 4000-character limit, which the files do not apply.
                  usage: `<Button label="Save" />${' '.repeat(5000)}`,
              }
            : component,
    ),
};

const read = <T>(files: Record<string, string>, file: string) => JSON.parse(files[file]) as T;

describe('scripts/catalog-files.ts - renderCatalogFiles', () => {
    const files = renderCatalogFiles({ catalog, site });
    const index = read<CatalogIndex>(files, 'catalog/index.json');

    test('the index lists every component by name with its import path, docs page and own file', () => {
        assert.deepEqual(
            index.components.map((c) => c.name),
            ['Button', 'DatePicker', 'Modal'],
        );
        assert.deepEqual(index.components[0], {
            name: 'Button',
            description: 'A clickable component.',
            phase: 'Stable',
            import: '@ptrn/react/Button',
            docs: 'https://example.test/components/button',
            url: 'https://example.test/catalog/components/Button.json',
        });
        assert.equal(index.version, '1.2.3');
        assert.equal(index.design, 'https://example.test/DESIGN.md');
        assert.equal(index.versions, 'https://example.test/catalog/versions.json');
    });

    test('every address in the index names a file, and every file is linked from it', () => {
        const linked = [...index.components.map((c) => c.url), index.icons.url, ...index.tokens.map((t) => t.url)].map(
            (url) => url.replace(`${site}/`, ''),
        );
        assert.deepEqual([...linked, 'catalog/index.json'].sort(), Object.keys(files).sort());
    });

    // The files are for an agent fetching one thing at a time, so they keep what the server's tools clip.
    test("a component's file holds its whole catalog entry, usage included", () => {
        const { version, component } = read<{ version: string; component: Catalog['components'][number] }>(
            files,
            'catalog/components/Button.json',
        );
        assert.equal(version, '1.2.3');
        assert.deepEqual(component, catalog.components[0]);
    });

    test('the icons file holds every icon, and each token group its tokens with their theme values', () => {
        assert.deepEqual(read(files, 'catalog/icons.json'), { version: '1.2.3', icons: catalog.icons });
        assert.deepEqual(index.tokens, [
            { kind: 'color', count: 2, url: 'https://example.test/catalog/tokens/color.json' },
            { kind: 'spacing', count: 2, url: 'https://example.test/catalog/tokens/spacing.json' },
        ]);
        const color = read<{ kind: string; tokens: Record<string, unknown>[] }>(files, 'catalog/tokens/color.json');
        assert.equal(color.kind, 'color');
        assert.deepEqual(color.tokens[0], {
            name: '--theme-color-ink',
            value: 'var(--theme-color-base-darkest)',
            themes: { 'project-theme-dark': 'var(--general-usa-color-white)' },
            description: '#-theme/color/ink',
        });
    });

    test("a release's folder links within itself", () => {
        const release = renderCatalogFiles({ catalog, site }, versionDir('1.2.3'));
        const releaseIndex = read<CatalogIndex>(release, 'v1.2.3/catalog/index.json');
        assert.equal(releaseIndex.components[0].url, 'https://example.test/v1.2.3/catalog/components/Button.json');
        assert.equal(releaseIndex.icons.url, 'https://example.test/v1.2.3/catalog/icons.json');
        assert.ok(Object.keys(release).every((file) => file.startsWith('v1.2.3/catalog/')));
    });
});

describe('scripts/catalog-files.ts - renderVersionsFile, compareVersions', () => {
    test('lists each version newest first with its index, and names the newest release as latest', () => {
        const file = JSON.parse(
            renderVersionsFile(site, ['0.0.2', '0.1.0', '0.0.10', '0.2.0-next.1']),
        ) as CatalogVersions;
        assert.equal(file.latest, '0.1.0');
        assert.deepEqual(
            file.versions.map((v) => v.version),
            ['0.2.0-next.1', '0.1.0', '0.0.10', '0.0.2'],
        );
        assert.equal(file.versions[1].url, 'https://example.test/v0.1.0/catalog/index.json');
    });

    test('lists none before the first release', () => {
        assert.deepEqual(JSON.parse(renderVersionsFile(site, [])), { versions: [] });
    });

    test('orders by number, and a prerelease before its release', () => {
        assert.ok(compareVersions('0.0.10', '0.0.9') > 0);
        assert.ok(compareVersions('1.0.0-next.2', '1.0.0') < 0);
        assert.ok(compareVersions('1.0.0-next.10', '1.0.0-next.9') > 0);
        assert.equal(compareVersions('1.2.3', '1.2.3'), 0);
    });
});
