/* eslint-disable no-console */
/**
 * Checks ptrn against every USWDS release from its baseline (`core` in tokens/uswds.json) to the latest, and the
 * baseline release itself.
 *
 * Npm run uswds:parity -- [--write] [--plan] [--baseline <version>] [--notes <dir>]
 *
 * - `--write` updates uswds-parity/report.json and uswds-parity/README.md.
 * - `--plan` prints the milestones and issues the report calls for. It writes nothing to GitHub. With GITHUB_REPOSITORY
 *   and GITHUB_TOKEN set, it compares with what the repository has; otherwise it plans for an empty one.
 * - `--baseline` replays from an older release, to see what a new one would produce. It cannot be combined with
 *   `--write`.
 * - `--notes` reads release notes from `<dir>/<version>.md` where GitHub's API is out of reach.
 *
 * Outstanding items are not a failure. A failed fetch, or a release whose contents cannot be read, is.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { baselineVersion } from '../uswds-core.js';
import { classify, readPtrn } from './classify.js';
import { releaseDelta } from './delta.js';
import { readGithub } from './github.js';
import { parseNotes } from './notes.js';
import { diffPackages } from './package-diff.js';
import { describePlan, planGithub } from './plan.js';
import { buildReport, readDecisions, renderFiles } from './report.js';
import { checkGithubLatest, downloadPackage, fetchNotes, fetchRegistry, releaseInfo } from './upstream.js';
import { compareVersions, previousRelease, releasesBetween } from './versions.js';

const args = process.argv.slice(2);
const option = (name: string) => (args.includes(name) ? (args[args.indexOf(name) + 1] ?? '') : '');

async function main() {
    const write = args.includes('--write');
    const replay = option('--baseline');
    if (write && replay) throw new Error('--baseline is a replay, so it cannot be combined with --write');
    const notesDir = option('--notes');

    const { latest, versions, time } = await fetchRegistry();
    if (!notesDir) await checkGithubLatest(latest);
    const baseline = replay || baselineVersion();
    if (!versions.includes(baseline)) throw new Error(`The baseline ${baseline} is not a published USWDS release`);
    if (compareVersions(baseline, latest) > 0) throw new Error(`The baseline ${baseline} is newer than ${latest}`);

    const previous = previousRelease(versions, baseline);
    const checked = [baseline, ...releasesBetween(versions, baseline, latest)];
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ptrn-uswds-parity-'));
    try {
        const deltas = [];
        let before = downloadPackage(previous, temp);
        for (const version of checked) {
            const after = downloadPackage(version, temp);
            const notes = parseNotes(await fetchNotes(version, notesDir));
            deltas.push(...releaseDelta(version, notes, diffPackages(before, after)));
            before = after;
        }
        const items = classify(deltas, readPtrn(), readDecisions());
        const releases = checked.map((version) => releaseInfo(version, time));
        const report = buildReport({ baseline, previous, latest, releases, items });

        console.log(`USWDS baseline ${baseline}, latest ${latest}: ${report.releasesAhead} releases ahead.`);
        for (const item of items) console.log(`  ${item.classification.padEnd(12)}  ${item.id}`);

        if (write)
            for (const [file, text] of Object.entries(await renderFiles(report))) {
                fs.writeFileSync(file, text);
                console.log(`Wrote ${path.relative(process.cwd(), file)}`);
            }

        if (args.includes('--plan')) {
            const { GITHUB_REPOSITORY: repository, GITHUB_TOKEN: token } = process.env;
            const existing =
                repository && token ? await readGithub(repository, token) : { labels: [], milestones: [], issues: [] };
            console.log(`\n${describePlan(planGithub(report, existing))}`);
        }
    } finally {
        fs.rmSync(temp, { recursive: true, force: true });
    }
}

main().catch((error: Error) => {
    console.error(`USWDS parity check failed: ${error.message}`);
    process.exit(1);
});
