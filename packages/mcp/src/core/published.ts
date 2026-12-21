import { gunzipSync } from 'node:zlib';

import type { Catalog } from './types.js';

/**
 * Reads published @ptrn/react releases from the npm registry. Every release ships the `catalog.json` that describes it
 * (its `prepack` writes it), so the registry is the archive of every version's data: the hosted MCP server serves any
 * version from it, and the docs site rebuilds its `/v<version>/catalog/` folders from it on each deploy.
 */

export const REACT_PACKAGE = '@ptrn/react';
export const REGISTRY = 'https://registry.npmjs.org';

export type Releases = {
    /** The `latest` dist-tag, when the package is published. */
    latest?: string;
    /** Each published version's tarball address. */
    tarballs: Record<string, string>;
};

type Fetch = typeof fetch;

/** How long one registry request may take before it is abandoned, so a hung registry cannot hang every request. */
export const REGISTRY_TIMEOUT = 10_000;

/** Every published version of @ptrn/react. Empty before the first release. */
export async function publishedReleases(fetcher: Fetch = fetch, registry = REGISTRY): Promise<Releases> {
    const response = await fetcher(`${registry}/${REACT_PACKAGE.replace('/', '%2F')}`, {
        // The abbreviated document: versions and dist-tags without every release's readme.
        headers: { accept: 'application/vnd.npm.install-v1+json' },
        signal: AbortSignal.timeout(REGISTRY_TIMEOUT),
    });
    if (response.status === 404) return { tarballs: {} };
    if (!response.ok) throw new Error(`${REACT_PACKAGE}: the registry answered ${response.status}`);

    const document = (await response.json()) as {
        'dist-tags'?: { latest?: string };
        versions?: Record<string, { dist?: { tarball?: string } }>;
    };
    const tarballs = Object.fromEntries(
        Object.entries(document.versions ?? {}).flatMap(([version, { dist }]) =>
            dist?.tarball ? [[version, dist.tarball]] : [],
        ),
    );
    return { latest: document['dist-tags']?.latest, tarballs };
}

/**
 * The `catalog.json` a published tarball ships, or `undefined` when that release has none.
 *
 * @param tarball The tarball's address, from `publishedReleases`.
 */
export async function publishedCatalog(tarball: string, fetcher: Fetch = fetch): Promise<Catalog | undefined> {
    const response = await fetcher(tarball, { signal: AbortSignal.timeout(REGISTRY_TIMEOUT) });
    if (!response.ok) throw new Error(`${tarball}: the registry answered ${response.status}`);
    const file = readTarEntry(gunzipSync(Buffer.from(await response.arrayBuffer())), 'package/catalog.json');
    return file ? (JSON.parse(file.toString('utf-8')) as Catalog) : undefined;
}

/**
 * One regular file from a tar archive, by its path inside the archive, or `undefined` when it is not there. Enough of
 * the format for an npm tarball: 512-byte headers, the ustar name prefix, and extended headers skipped like any entry.
 */
export function readTarEntry(tar: Buffer, name: string): Buffer | undefined {
    let offset = 0;
    while (offset + 512 <= tar.length) {
        const header = tar.subarray(offset, offset + 512);
        if (header.every((byte) => byte === 0)) return undefined;

        const field = (start: number, length: number) =>
            header
                .subarray(start, start + length)
                .toString('utf-8')
                .replace(/\0[\s\S]*$/, '');
        const prefix = field(345, 155);
        const entry = prefix ? `${prefix}/${field(0, 100)}` : field(0, 100);
        const size = parseInt(field(124, 12).trim() || '0', 8);
        const type = field(156, 1);
        const body = offset + 512;

        if (entry === name && (type === '0' || type === '')) return tar.subarray(body, body + size);
        offset = body + Math.ceil(size / 512) * 512;
    }
    return undefined;
}
