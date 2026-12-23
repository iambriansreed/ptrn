/* eslint-disable no-console */
/**
 * Checks the USWDS primitives in `tokens/` against the token sources of a USWDS Core release (`@uswds/uswds`), so a
 * drift between the Figma Design Kit the tokens come from and the USWDS code is caught: a color whose hex changed, a
 * spacing step or type-scale size that moved, or a token the kit has that USWDS Core does not.
 *
 * Npx tsx scripts/uswds-check.ts [--uswds <version>] [--package <extracted @uswds/uswds dir>] [--write]
 *
 * By default the release recorded in `tokens/uswds.json` is downloaded with `npm pack` into a temporary directory;
 * `--package` points at an already extracted copy instead. The kit is the source of truth, so a shared token whose
 * values differ is not an error in itself: `tokens/uswds.json` records the known differences, and the command exits 1
 * only when the comparison no longer matches that record (new drift, or a difference that went away). `--write`
 * refreshes the record after the differences have been reviewed.
 *
 * The recorded release is also ptrn's USWDS baseline, the version the docs site and the README say ptrn is synced to.
 * So `--uswds <newer> --write` moves the baseline, and is refused while the parity report (uswds-parity/) has not
 * covered that release or still lists outstanding items.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { BASELINE_FILE, ptrnPrimitives, uswdsColors, uswdsSpacing, uswdsTypeScale } from './uswds-core.js';
import { parityBlockers, readReport } from './uswds-parity/report.js';

const args = process.argv.slice(2);
const option = (name: string, fallback: string) => {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : fallback;
};
const recordFile = BASELINE_FILE;

type Difference = { kit: string; core: string };
type CheckRecord = {
    core: string;
    checkedAt?: string;
    shared?: number;
    differences?: { [css: string]: Difference };
    kitOnly?: string[];
};
const record: CheckRecord = JSON.parse(fs.readFileSync(recordFile, 'utf8'));
const version = option('--uswds', record.core);

// --- compare ---------------------------------------------------------------------------------------------------------

function main() {
    if (args.includes('--write') && version !== record.core) {
        const blockers = parityBlockers(readReport(), version);
        if (blockers.length) {
            console.error(`The USWDS baseline cannot move from ${record.core} to ${version}:`);
            blockers.forEach((line) => console.error(`  ${line}`));
            console.error('Run `npm run uswds:parity -- --write`, then close the gaps or record a decision for each.');
            process.exit(1);
        }
    }

    let dir = option('--package', '');
    let temp: string | null = null;
    if (!dir) {
        temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ptrn-uswds-'));
        console.log(`Downloading @uswds/uswds@${version}`);
        execFileSync('npm', ['pack', `@uswds/uswds@${version}`, '--silent', '--pack-destination', temp], {
            stdio: 'pipe',
        });
        const tarball = fs.readdirSync(temp).find((file) => file.endsWith('.tgz'))!;
        execFileSync('tar', ['-xzf', path.join(temp, tarball), '-C', temp, 'package/packages/uswds-core/src/styles'], {
            stdio: 'pipe',
        });
        dir = path.join(temp, 'package');
    }

    try {
        const uswds = new Map([...uswdsColors(dir), ...uswdsSpacing(dir), ...uswdsTypeScale(dir)]);
        const kit = ptrnPrimitives();

        const differences: { [css: string]: Difference } = {};
        const kitOnly: string[] = [];
        let shared = 0;
        for (const [tokenPath, { value, css }] of kit) {
            const expected = uswds.get(tokenPath);
            if (expected === undefined) kitOnly.push(tokenPath);
            else if (expected !== value) differences[css] = { kit: value, core: expected };
            else shared++;
        }
        const uswdsOnly = [...uswds.keys()].filter((tokenPath) => !kit.has(tokenPath)).length;
        const differing = Object.keys(differences);

        console.log(`USWDS Core ${version}: ${uswds.size} primitives; the kit: ${kit.size}.`);
        console.log(`  ${shared} shared tokens agree.`);
        console.log(
            `  ${kitOnly.length} kit tokens are not in USWDS Core${kitOnly.length ? `: ${kitOnly.join(', ')}` : '.'}`,
        );
        console.log(`  ${uswdsOnly} USWDS Core tokens are not in the kit (the kit exports a subset).`);
        if (differing.length) {
            console.log(`  ${differing.length} shared tokens differ:`);
            for (const css of differing)
                console.log(`    ${css}: the kit has ${differences[css].kit}, USWDS Core has ${differences[css].core}`);
        }

        // The record is the reviewed state; anything else is drift to look at.
        const known = record.differences ?? {};
        const drift = [
            ...differing
                .filter(
                    (css) =>
                        !known[css] ||
                        known[css].kit !== differences[css].kit ||
                        known[css].core !== differences[css].core,
                )
                .map((css) => `${css} differs and tokens/uswds.json does not record it that way`),
            ...Object.keys(known)
                .filter((css) => !differences[css])
                .map((css) => `${css} is recorded as a difference but agrees now`),
        ];
        if (version !== record.core)
            drift.push(`checked USWDS Core ${version}; tokens/uswds.json records ${record.core}`);

        if (args.includes('--write')) {
            const next: CheckRecord = {
                core: version,
                checkedAt: new Date().toISOString().slice(0, 10),
                shared,
                differences,
                kitOnly,
            };
            fs.writeFileSync(recordFile, `${JSON.stringify(next, null, 4)}\n`);
            console.log(`\nRecorded in tokens/uswds.json.`);
        } else if (drift.length) {
            console.error(`\nThe comparison does not match tokens/uswds.json:`);
            drift.forEach((line) => console.error(`  ${line}`));
            console.error('Review the differences, then run with --write to record them.');
            process.exit(1);
        } else {
            console.log(`\nMatches tokens/uswds.json (checked ${record.checkedAt ?? 'before'}).`);
        }
    } finally {
        if (temp) fs.rmSync(temp, { recursive: true, force: true });
    }
}

main();
