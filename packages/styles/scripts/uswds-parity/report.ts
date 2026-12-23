/** The committed report: uswds-parity/report.json for the site and tools, uswds-parity/README.md for people. */
import fs from 'node:fs';
import path from 'node:path';

import { format, resolveConfig } from 'prettier';

import { CATEGORIES, CATEGORY_LABELS, Counts, Decision, Item, Release, Report } from './types.js';
import { compareVersions } from './versions.js';

export const PARITY_DIR = path.resolve(import.meta.dirname, '../../../../uswds-parity');
const REPORT_FILE = path.join(PARITY_DIR, 'report.json');

const readJson = <T>(file: string): T => JSON.parse(fs.readFileSync(file, 'utf8')) as T;
export const readReport = () => readJson<Report>(REPORT_FILE);
export const readDecisions = () => readJson<Record<string, Decision>>(path.join(PARITY_DIR, 'decisions.json'));

export function count(items: Item[]): Counts {
    const tally = (category: string, classification: string) =>
        items.filter((item) => item.category === category && item.classification === classification).length;
    return Object.fromEntries(
        CATEGORIES.map((category) => [
            category,
            {
                covered: tally(category, 'covered'),
                outstanding: tally(category, 'outstanding'),
                outOfScope: tally(category, 'out-of-scope'),
            },
        ]),
    ) as Counts;
}

const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;

export function buildReport(input: {
    baseline: string;
    previous: string;
    latest: string;
    releases: Release[];
    items: Item[];
}): Report {
    const { baseline, previous, latest, releases, items } = input;
    const ahead = items.filter((item) => item.release !== baseline);
    const releasesAhead = releases.filter(({ version }) => version !== baseline).length;
    const open = items.filter((item) => item.classification === 'outstanding').length;
    const behind = releasesAhead ? `, ${plural(releasesAhead, 'release')} behind` : '';
    return {
        summary: `${baseline}${behind}, ${open ? `${plural(open, 'item')} open` : 'nothing open'}`,
        baseline,
        latest,
        releasesAhead,
        counts: count(ahead),
        audit: { version: baseline, previous, counts: count(items.filter((item) => item.release === baseline)) },
        releases,
        items,
    };
}

/** Why the baseline cannot move to `version` yet. Empty when the report covers it and nothing is outstanding. */
export function parityBlockers(report: Report, version: string): string[] {
    if (!report.releases.some((release) => release.version === version))
        return [`uswds-parity/report.json has not checked ${version}`];
    return report.items
        .filter((item) => item.classification === 'outstanding' && compareVersions(item.release, version) <= 0)
        .map((item) => `outstanding: ${item.id}`);
}

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/\s+/g, ' ');

function countsTable(counts: Counts) {
    const rows = CATEGORIES.map((category) => {
        const { covered, outstanding, outOfScope } = counts[category];
        return `| ${CATEGORY_LABELS[category]} | ${covered} | ${outstanding} | ${outOfScope} |`;
    });
    return ['| Category | Covered | Outstanding | Out of scope |', '| --- | --- | --- | --- |', ...rows].join('\n');
}

function itemList(items: Item[]) {
    if (!items.length) return 'None.';
    const rows = items.map((item) => {
        const where = item.ptrn.join(', ') || item.uswds.join(', ') || item.packages.join(', ');
        const title = `${item.title}${item.breaking ? ' (breaking)' : ''}`;
        return `| ${cell(title)} | ${CATEGORY_LABELS[item.category]} | ${cell(where)} | ${cell(item.reason)} |`;
    });
    return ['| USWDS change | Category | Where | ptrn |', '| --- | --- | --- | --- |', ...rows].join('\n');
}

export function markdown(report: Report): string {
    const { baseline, latest, releasesAhead, releases, items, counts, audit } = report;
    const section = (release: Release, tally: Counts) => {
        const own = items.filter((item) => item.release === release.version);
        const of = (classification: string) => own.filter((item) => item.classification === classification);
        return [
            `## USWDS ${release.version}`,
            `Published ${release.publishedAt}. [Release notes](${release.notesUrl}).`,
            release.version === baseline
                ? `This is the baseline. Its changes since ${audit.previous} are checked too, so that being synced to it is shown rather than assumed.`
                : '',
            countsTable(tally),
            '### Outstanding',
            itemList(of('outstanding')),
            '### Covered',
            itemList(of('covered')),
            ...(of('out-of-scope').length ? ['### Out of scope', itemList(of('out-of-scope'))] : []),
        ];
    };
    const newestFirst = [...releases].sort((a, b) => compareVersions(b.version, a.version));
    return [
        '<!-- Written by `npm run uswds:parity -- --write`. Edit decisions.json instead. -->',
        '# USWDS parity',
        `ptrn is synced to the U.S. Web Design System (USWDS) **${baseline}**. The latest release is **${latest}**${
            releasesAhead ? `, ${plural(releasesAhead, 'release')} ahead` : ', the same one'
        }.`,
        ...(releasesAhead ? ['Totals for the releases ahead:', countsTable(counts)] : []),
        ...newestFirst.flatMap((release) =>
            section(release, count(items.filter((item) => item.release === release.version))),
        ),
        '## How this is made',
        [
            'The changes come from each release’s notes and from comparing the published `@uswds/uswds` packages.',
            'Tokens, icons, and added or removed components are compared with ptrn automatically. A style, markup or',
            'behavior change stays outstanding until someone reviews it and records the answer in',
            '[decisions.json](decisions.json). Out of scope always needs a named approver.',
        ].join(' '),
    ]
        .filter(Boolean)
        .join('\n\n');
}

/** Both files, formatted as `prettier --check` expects them. */
export async function renderFiles(report: Report): Promise<Record<string, string>> {
    const contents = { [REPORT_FILE]: JSON.stringify(report), [path.join(PARITY_DIR, 'README.md')]: markdown(report) };
    const formatted = await Promise.all(
        Object.entries(contents).map(async ([file, text]) => [
            file,
            await format(text, { ...(await resolveConfig(file)), filepath: file }),
        ]),
    );
    return Object.fromEntries(formatted) as Record<string, string>;
}
