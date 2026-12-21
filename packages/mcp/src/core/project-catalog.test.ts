import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';

import { installedCatalogFile, loadCatalog, loadProjectCatalog } from './catalog.js';
import { fixture } from './fixture.js';

describe('src/core/catalog.ts - installedCatalogFile, loadProjectCatalog', () => {
    let project: string;

    before(() => {
        project = fs.mkdtempSync(path.join(os.tmpdir(), 'ptrn-project-'));
        const react = path.join(project, 'node_modules', '@ptrn', 'react');
        fs.mkdirSync(react, { recursive: true });
        fs.writeFileSync(path.join(react, 'catalog.json'), JSON.stringify(fixture));
        fs.mkdirSync(path.join(project, 'src', 'pages'), { recursive: true });
    });

    after(() => fs.rmSync(project, { recursive: true, force: true }));

    // The server starts wherever the client runs it, often a folder inside the project.
    test("finds the installed @ptrn/react's catalog from the project or any folder inside it", () => {
        const expected = path.join(project, 'node_modules', '@ptrn', 'react', 'catalog.json');
        assert.equal(installedCatalogFile(project), expected);
        assert.equal(installedCatalogFile(path.join(project, 'src', 'pages')), expected);
    });

    test("serves the installed release's catalog, so the answers match the version the project imports", () => {
        const { catalog, file } = loadProjectCatalog(path.join(project, 'src'));
        assert.equal(catalog.meta.version, fixture.meta.version);
        assert.ok(file?.endsWith(path.join('@ptrn', 'react', 'catalog.json')));
    });

    test('serves the catalog built into the package where @ptrn/react is not installed', () => {
        const elsewhere = fs.mkdtempSync(path.join(os.tmpdir(), 'ptrn-empty-'));
        try {
            const { catalog, file } = loadProjectCatalog(elsewhere);
            assert.equal(file, undefined);
            assert.equal(catalog.meta.version, loadCatalog().meta.version);
        } finally {
            fs.rmSync(elsewhere, { recursive: true, force: true });
        }
    });
});
