import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, test } from 'node:test';

import { fixture } from './fixture.js';
import { registryCatalogs } from './http.js';
import { publishedCatalog, publishedReleases, readTarEntry } from './published.js';
import type { Catalog } from './types.js';

/** A gzipped tarball laid out like `npm pack` makes one: every file under `package/`. */
function npmTarball(files: Record<string, string>): Buffer {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ptrn-tarball-'));
    try {
        for (const [file, contents] of Object.entries(files)) {
            fs.mkdirSync(path.dirname(path.join(dir, 'package', file)), { recursive: true });
            fs.writeFileSync(path.join(dir, 'package', file), contents);
        }
        // COPYFILE_DISABLE keeps macOS tar from adding AppleDouble entries.
        execFileSync('tar', ['-czf', 'out.tgz', 'package'], {
            cwd: dir,
            env: { ...process.env, COPYFILE_DISABLE: '1' },
        });
        return fs.readFileSync(path.join(dir, 'out.tgz'));
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

const REGISTRY_URL = 'https://registry.npmjs.org/@ptrn%2Freact';
const catalogOf = (version: string): Catalog => ({ ...fixture, meta: { ...fixture.meta, version } });

/** A fake registry: the package document and one tarball per version, counting the requests it answers. */
function fakeRegistry(versions: Record<string, Catalog | undefined>, latest?: string) {
    const requests: string[] = [];
    const tarballs = Object.fromEntries(
        Object.entries(versions).map(([version, catalog]) => [
            `https://registry.test/react-${version}.tgz`,
            npmTarball({
                'package.json': JSON.stringify({ name: '@ptrn/react', version }),
                ...(catalog ? { 'catalog.json': JSON.stringify(catalog) } : {}),
            }),
        ]),
    );
    const fetcher = (async (input: string | URL | Request) => {
        const url = String(input);
        requests.push(url);
        if (url === REGISTRY_URL) {
            if (!Object.keys(versions).length) return new Response('{}', { status: 404 });
            return Response.json({
                'dist-tags': latest ? { latest } : {},
                versions: Object.fromEntries(
                    Object.keys(versions).map((v) => [
                        v,
                        { dist: { tarball: `https://registry.test/react-${v}.tgz` } },
                    ]),
                ),
            });
        }
        const tarball = tarballs[url];
        return tarball ? new Response(new Uint8Array(tarball)) : new Response('', { status: 404 });
    }) as typeof fetch;
    return { fetcher, requests };
}

describe('src/core/published.ts - readTarEntry, publishedReleases, publishedCatalog', () => {
    test('reads one file out of an npm tarball, and nothing for a path it does not hold', async () => {
        const { gunzipSync } = await import('node:zlib');
        const tar = gunzipSync(npmTarball({ 'catalog.json': '{"a":1}', 'dist/index.js': 'x'.repeat(700) }));
        assert.equal(readTarEntry(tar, 'package/catalog.json')?.toString(), '{"a":1}');
        assert.equal(readTarEntry(tar, 'package/dist/index.js')?.length, 700);
        assert.equal(readTarEntry(tar, 'package/missing.json'), undefined);
    });

    test('lists every published version with its tarball and the latest dist-tag', async () => {
        const { fetcher } = fakeRegistry({ '0.0.1': catalogOf('0.0.1'), '0.0.2': catalogOf('0.0.2') }, '0.0.2');
        assert.deepEqual(await publishedReleases(fetcher), {
            latest: '0.0.2',
            tarballs: {
                '0.0.1': 'https://registry.test/react-0.0.1.tgz',
                '0.0.2': 'https://registry.test/react-0.0.2.tgz',
            },
        });
    });

    test('lists nothing before the first release, and fails on any other registry error', async () => {
        assert.deepEqual(await publishedReleases(fakeRegistry({}).fetcher), { tarballs: {} });
        const broken = (async () => new Response('', { status: 503 })) as typeof fetch;
        await assert.rejects(publishedReleases(broken), /503/);
    });

    test("reads a release's catalog.json, and nothing from a release that ships none", async () => {
        const { fetcher } = fakeRegistry({ '0.0.1': undefined, '0.0.2': catalogOf('0.0.2') }, '0.0.2');
        assert.equal((await publishedCatalog('https://registry.test/react-0.0.2.tgz', fetcher))?.meta.version, '0.0.2');
        assert.equal(await publishedCatalog('https://registry.test/react-0.0.1.tgz', fetcher), undefined);
    });
});

describe('src/core/http.ts - registryCatalogs', () => {
    const fallback = catalogOf('built-in');

    test('serves the latest release by default and any release by version', async () => {
        const { fetcher } = fakeRegistry({ '0.0.1': catalogOf('0.0.1'), '0.0.2': catalogOf('0.0.2') }, '0.0.2');
        const catalogs = registryCatalogs(fallback, fetcher);
        assert.equal((await catalogs())?.meta.version, '0.0.2');
        assert.equal((await catalogs('0.0.1'))?.meta.version, '0.0.1');
        assert.equal(await catalogs('9.9.9'), undefined);
    });

    test('serves the built-in catalog as the latest until a release ships one', async () => {
        assert.equal((await registryCatalogs(fallback, fakeRegistry({}).fetcher)())?.meta.version, 'built-in');
        const { fetcher } = fakeRegistry({ '0.0.1': undefined }, '0.0.1');
        const catalogs = registryCatalogs(fallback, fetcher);
        assert.equal((await catalogs())?.meta.version, 'built-in');
        assert.equal(await catalogs('0.0.1'), undefined);
    });

    test('downloads each release once, and asks for the version list again only after five minutes', async () => {
        let clock = 0;
        const { fetcher, requests } = fakeRegistry({ '0.0.1': catalogOf('0.0.1') }, '0.0.1');
        const catalogs = registryCatalogs(fallback, fetcher, () => clock);
        await catalogs();
        await catalogs('0.0.1');
        await catalogs();
        assert.deepEqual(requests, [REGISTRY_URL, 'https://registry.test/react-0.0.1.tgz']);
        clock = 5 * 60 * 1000 + 1;
        await catalogs();
        assert.deepEqual(requests, [REGISTRY_URL, 'https://registry.test/react-0.0.1.tgz', REGISTRY_URL]);
    });

    // A registry outage must not stick: the next request asks again.
    test('does not keep a failed lookup', async () => {
        let down = true;
        const { fetcher: registry } = fakeRegistry({ '0.0.1': catalogOf('0.0.1') }, '0.0.1');
        const fetcher = (async (input: string | URL | Request) =>
            down ? new Response('', { status: 503 }) : registry(input)) as typeof fetch;
        const catalogs = registryCatalogs(fallback, fetcher);
        await assert.rejects(catalogs(), /503/);
        down = false;
        assert.equal((await catalogs())?.meta.version, '0.0.1');
    });
});

describe('registry requests time out', () => {
    test('every registry request carries an abort signal', async () => {
        const signals: (AbortSignal | null | undefined)[] = [];
        const fetcher = (async (input: string | URL | Request, init?: RequestInit) => {
            signals.push(init?.signal);
            return String(input) === REGISTRY_URL
                ? Response.json({
                      'dist-tags': { latest: '1.0.0' },
                      versions: { '1.0.0': { dist: { tarball: 'https://registry.test/react-1.0.0.tgz' } } },
                  })
                : new Response(new Uint8Array(npmTarball({ 'catalog.json': JSON.stringify(catalogOf('1.0.0')) })));
        }) as typeof fetch;

        const { tarballs } = await publishedReleases(fetcher);
        await publishedCatalog(tarballs['1.0.0'], fetcher);
        assert.equal(signals.length, 2);
        for (const signal of signals) assert.ok(signal instanceof AbortSignal);
    });
});
