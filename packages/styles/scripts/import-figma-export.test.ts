import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, it } from 'node:test';
import zlib from 'node:zlib';

import { figmaFileKey, importArgs, importFigmaExport, readZip } from './import-figma-export.js';

const KEY = 'AbCdEf0123456789xyzQrs';

/** The export a ptrn Export Tokens run produces: a manifest, two collections and a stylesheet. */
const exportFiles = (source: Record<string, string> = {}) => ({
    'tokens/manifest.json': JSON.stringify({
        source: {
            figmaFile: 'USWDS Design Kit',
            exportedAt: 'December 16, 2026',
            exporter: 'ptrn Export Tokens',
            ...source,
        },
        collections: [
            { name: 'Color', slug: 'color', kind: 'variables', file: 'color.tokens.json' },
            {
                name: 'Theme',
                slug: 'theme',
                kind: 'variables',
                files: { default: 'theme/default.tokens.json', dark: 'theme/dark.tokens.json' },
            },
        ],
    }),
    'tokens/color.tokens.json': '{"color":{}}',
    'tokens/theme/default.tokens.json': '{"theme":{}}',
    'tokens/theme/dark.tokens.json': '{"theme":{}}',
    'tokens.css': ':root {}',
});

/** A ZIP of `files`, each entry stored or deflated, as the plugin or macOS would write it. */
function zip(files: Record<string, string>, deflate = false) {
    const locals: Buffer[] = [];
    const central: Buffer[] = [];
    let offset = 0;
    for (const [name, text] of Object.entries(files)) {
        const raw = Buffer.from(text);
        const data = deflate ? zlib.deflateRawSync(raw) : raw;
        const nameBytes = Buffer.from(name);
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0);
        local.writeUInt16LE(deflate ? 8 : 0, 8);
        local.writeUInt32LE(data.length, 18);
        local.writeUInt32LE(raw.length, 22);
        local.writeUInt16LE(nameBytes.length, 26);
        const entry = Buffer.alloc(46);
        entry.writeUInt32LE(0x02014b50, 0);
        entry.writeUInt16LE(deflate ? 8 : 0, 10);
        entry.writeUInt32LE(data.length, 20);
        entry.writeUInt32LE(raw.length, 24);
        entry.writeUInt16LE(nameBytes.length, 28);
        entry.writeUInt32LE(offset, 42);
        locals.push(local, nameBytes, data);
        central.push(entry, nameBytes);
        offset += 30 + nameBytes.length + data.length;
    }
    const directory = Buffer.concat(central);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(Object.keys(files).length, 8);
    end.writeUInt16LE(Object.keys(files).length, 10);
    end.writeUInt32LE(directory.length, 12);
    end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, directory, end]);
}

let dir: string;
let tokensDir: string;
const quiet = () => {};
const manifestOf = () => JSON.parse(fs.readFileSync(path.join(tokensDir, 'manifest.json'), 'utf8'));
const lookUp = async () => ({ name: 'USWDS Design Kit', version: '2219876543', lastModified: '2026-12-01T10:00:00Z' });

beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ptrn-import-'));
    tokensDir = path.join(dir, 'tokens');
    fs.mkdirSync(path.join(tokensDir, 'old-collection'), { recursive: true });
    fs.writeFileSync(path.join(tokensDir, 'uswds.json'), '{"release":"3.14.0"}');
    fs.writeFileSync(path.join(tokensDir, 'color.tokens.json'), '{"stale":true}');
    fs.writeFileSync(path.join(tokensDir, 'old-collection', 'gone.tokens.json'), '{}');
});

describe('tokens:import', () => {
    it('reads stored and deflated ZIP entries', () => {
        for (const deflate of [false, true]) {
            const files = readZip(zip({ 'a.json': '{"a":1}', 'b/c.json': '{"c":2}' }, deflate));
            assert.equal(files.get('a.json')!.toString(), '{"a":1}');
            assert.equal(files.get('b/c.json')!.toString(), '{"c":2}');
        }
    });

    it('replaces the token files from the plugin ZIP, keeping uswds.json and dropping what the export lacks', async () => {
        const source = path.join(dir, 'export.zip');
        fs.writeFileSync(source, zip({ ...exportFiles(), '__MACOSX/tokens/._color.tokens.json': 'fork' }, true));

        const { removed } = await importFigmaExport({ source, tokensDir, lookUp, log: quiet });

        assert.equal(fs.readFileSync(path.join(tokensDir, 'color.tokens.json'), 'utf8'), '{"color":{}}');
        assert.ok(fs.existsSync(path.join(tokensDir, 'theme', 'dark.tokens.json')));
        assert.equal(fs.readFileSync(path.join(tokensDir, 'uswds.json'), 'utf8'), '{"release":"3.14.0"}');
        assert.deepEqual(removed, ['old-collection/gone.tokens.json']);
        assert.ok(!fs.existsSync(path.join(tokensDir, 'tokens.css')), 'stylesheets in the ZIP are not token files');
    });

    it('takes the unzipped folder or its tokens/ folder too', async () => {
        const unzipped = path.join(dir, 'unzipped');
        for (const [name, text] of Object.entries(exportFiles())) {
            fs.mkdirSync(path.dirname(path.join(unzipped, name)), { recursive: true });
            fs.writeFileSync(path.join(unzipped, name), text);
        }
        await importFigmaExport({ source: unzipped, tokensDir, lookUp, log: quiet });
        assert.equal(manifestOf().collections.length, 2);
        await importFigmaExport({ source: path.join(unzipped, 'tokens'), tokensDir, lookUp, log: quiet });
        assert.equal(manifestOf().collections.length, 2);
    });

    it('records the key the plugin wrote, with the version and last-modified time from Figma', async () => {
        const source = path.join(dir, 'export.zip');
        fs.writeFileSync(source, zip(exportFiles({ figmaFileKey: KEY })));
        await importFigmaExport({ source, tokensDir, lookUp, log: quiet });
        const { source: provenance } = manifestOf();
        assert.equal(provenance.figmaFileKey, KEY);
        assert.equal(provenance.figmaFileUrl, `https://www.figma.com/design/${KEY}`);
        assert.equal(provenance.figmaVersion, '2219876543');
        assert.equal(provenance.figmaLastModified, '2026-12-01T10:00:00Z');
    });

    it('takes the key from --figma-file, and keeps it without a version when Figma cannot be reached', async () => {
        const source = path.join(dir, 'export.zip');
        fs.writeFileSync(source, zip(exportFiles()));
        const lines: string[] = [];
        await importFigmaExport({
            source,
            tokensDir,
            figmaFile: `https://www.figma.com/design/${KEY}/USWDS?node-id=0-1`,
            lookUp: async () => {
                throw new Error('Figma answered 403 Forbidden');
            },
            log: (line) => lines.push(line),
        });
        assert.equal(manifestOf().source.figmaFileKey, KEY);
        assert.equal(manifestOf().source.figmaVersion, undefined);
        assert.ok(lines.some((line) => line.includes('403')));
    });

    it('refuses an export whose manifest lists a missing file, and leaves tokens/ alone', async () => {
        const files = exportFiles();
        delete (files as Record<string, string>)['tokens/theme/dark.tokens.json'];
        const source = path.join(dir, 'export.zip');
        fs.writeFileSync(source, zip(files));
        await assert.rejects(importFigmaExport({ source, tokensDir, lookUp, log: quiet }), /theme\/dark\.tokens\.json/);
        assert.equal(fs.readFileSync(path.join(tokensDir, 'color.tokens.json'), 'utf8'), '{"stale":true}');
    });

    // `npm run tokens:import -- export.zip` printed the usage line: with no --figma-file, the argument at index 0 was
    // taken for the flag's value and skipped, so the export path itself was never read.
    it('reads the export path with or without --figma-file', () => {
        assert.deepEqual(importArgs(['export.zip']), { source: 'export.zip', figmaFile: undefined });
        assert.deepEqual(importArgs(['export.zip', '--figma-file', KEY]), { source: 'export.zip', figmaFile: KEY });
        assert.deepEqual(importArgs(['--figma-file', KEY, 'export.zip']), { source: 'export.zip', figmaFile: KEY });
        assert.deepEqual(importArgs([]), { source: undefined, figmaFile: undefined });
    });

    it('reads a file key from every Figma link form', () => {
        assert.equal(figmaFileKey(`https://www.figma.com/design/${KEY}/Kit`), KEY);
        assert.equal(figmaFileKey(`https://www.figma.com/file/${KEY}/Kit`), KEY);
        assert.equal(figmaFileKey(KEY), KEY);
        assert.equal(figmaFileKey('https://example.com/design/x'), null);
    });
});
