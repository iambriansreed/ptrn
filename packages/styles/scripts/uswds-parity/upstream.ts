/**
 * Everything the parity checker reads from outside the repo: the `@uswds/uswds` registry metadata, the release notes of
 * uswds/uswds on GitHub, and the published packages. Every failure throws, because a fetch that quietly returned
 * nothing would read as parity.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { Release } from './types.js';
import { compareVersions, isStable } from './versions.js';

export const PACKAGE = '@uswds/uswds';
const REGISTRY = 'https://registry.npmjs.org/@uswds%2fuswds';
const RELEASES = 'https://api.github.com/repos/uswds/uswds/releases';

type Fetch = typeof fetch;

async function getJson<T>(url: string, what: string, fetcher: Fetch): Promise<T> {
    const github = url.startsWith('https://api.github.com/');
    const token = process.env.GITHUB_TOKEN;
    let response: Response;
    try {
        response = await fetcher(url, {
            headers: {
                accept: github ? 'application/vnd.github+json' : 'application/json',
                ...(github && token ? { authorization: `Bearer ${token}` } : {}),
            },
            signal: AbortSignal.timeout(60_000),
        });
    } catch (error) {
        throw new Error(`Could not fetch ${what} (${url}): ${(error as Error).message}`);
    }
    if (!response.ok) throw new Error(`Could not fetch ${what}: ${url} answered ${response.status}`);
    return (await response.json()) as T;
}

/** The latest published release and every published version, with the time each was published. */
export async function fetchRegistry(fetcher: Fetch = fetch) {
    const body = await getJson<{ 'dist-tags'?: { latest?: string }; time?: Record<string, string> }>(
        REGISTRY,
        `the ${PACKAGE} registry metadata`,
        fetcher,
    );
    const latest = body['dist-tags']?.latest;
    if (!latest || !isStable(latest) || !body.time?.[latest])
        throw new Error(`The ${PACKAGE} registry metadata names no usable latest release`);
    const { time } = body;
    return { latest, versions: Object.keys(time).filter(isStable), time };
}

/** Throws when GitHub has a newer full release than npm: npm is still catching up, or something is wrong with it. */
export async function checkGithubLatest(npmLatest: string, fetcher: Fetch = fetch) {
    const { tag_name: tag } = await getJson<{ tag_name: string }>(
        `${RELEASES}/latest`,
        'the latest USWDS release on GitHub',
        fetcher,
    );
    const version = tag.replace(/^v/, '');
    if (isStable(version) && compareVersions(version, npmLatest) > 0)
        throw new Error(`GitHub has USWDS ${version} but npm's latest is ${npmLatest}. Run again once npm has it.`);
}

export const notesUrl = (version: string) => `https://github.com/uswds/uswds/releases/tag/v${version}`;

/** A release's notes, from GitHub or from `<notesDir>/<version>.md` when GitHub's API is out of reach. */
export async function fetchNotes(version: string, notesDir: string, fetcher: Fetch = fetch): Promise<string> {
    let notes: string | null;
    if (notesDir) notes = fs.readFileSync(path.join(notesDir, `${version}.md`), 'utf8');
    else {
        const url = `${RELEASES}/tags/v${version}`;
        ({ body: notes } = await getJson<{ body: string | null }>(url, `the USWDS ${version} notes`, fetcher));
    }
    if (!notes?.trim()) throw new Error(`The USWDS ${version} release notes are empty`);
    return notes;
}

export const releaseInfo = (version: string, time: Record<string, string>): Release => ({
    version,
    publishedAt: time[version].slice(0, 10),
    notesUrl: notesUrl(version),
});

/** Downloads a published package with `npm pack` and extracts what the comparison reads. Returns the package folder. */
export function downloadPackage(version: string, into: string): string {
    const dir = path.join(into, version);
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('npm', ['pack', `${PACKAGE}@${version}`, '--silent', '--pack-destination', dir], { stdio: 'pipe' });
    const tarball = fs.readdirSync(dir).find((file) => file.endsWith('.tgz'));
    if (!tarball) throw new Error(`npm pack downloaded nothing for ${PACKAGE}@${version}`);
    const wanted = ['package/packages', 'package/dist/css/uswds.css', 'package/dist/img/usa-icons'];
    execFileSync('tar', ['-xzf', path.join(dir, tarball), '-C', dir, ...wanted], { stdio: 'pipe' });
    return path.join(dir, 'package');
}
