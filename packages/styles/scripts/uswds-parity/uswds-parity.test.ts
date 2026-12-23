import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import { baselineVersion } from '../uswds-core.js';
import { classify, type Ptrn } from './classify.js';
import { packageComponent, releaseDelta } from './delta.js';
import { parseNotes } from './notes.js';
import { type PackageDiff, scriptText, selectorPackages } from './package-diff.js';
import { type Existing, issueTitle, planGithub } from './plan.js';
import { buildReport, parityBlockers, readDecisions, readReport, renderFiles } from './report.js';
import { type Decision, type Item } from './types.js';
import { checkGithubLatest, fetchNotes, fetchRegistry, releaseInfo } from './upstream.js';
import { previousRelease, releasesBetween } from './versions.js';

const NOTES = `# What's new

## Features

| Package | A11y | Breaking | Markup change | Description |
|:--|:--|:--|:--|:--|
| \`usa-accordion\`, \`uswds-core\` | Yes | Yes | Yes | **Added an icon option.** A new \`$theme-accordion-icon-position\` setting. Thanks @someone, @else-1! (#1, #2)<br><br>✏️ Teams should check. |
| \`usa-breadcrumb\` | - | - | - | **Breadcrumbs wrap.** They wrap. |
| \`uswds-core\` | - | - | - | **Fixed the language selector Escape key.** (#3) |

## Dependencies

| Dependency name | Previous version | New version |
|:--|:--|:--|
| lit | 1.0.0 | 2.0.0 |
`;

const diff = (overrides: Partial<PackageDiff> = {}): PackageDiff => ({
    added: [],
    removed: [],
    changed: new Map(),
    alongside: new Map(),
    tokens: [],
    settings: [],
    icons: [],
    ...overrides,
});

const ptrn = (overrides: Partial<Ptrn> = {}): Ptrn => ({
    components: new Map([['Accordion', ['Accordion']]]),
    tokens: new Map(),
    theme: new Map(),
    icons: new Map(),
    ...overrides,
});

const answer = (json: unknown, status = 200) =>
    (async () => new Response(JSON.stringify(json), { status })) as unknown as typeof fetch;

describe('versions', () => {
    const versions = ['3.9.0', '3.13.0', '3.14.0', '3.14.1', '3.15.0', '4.0.0', '4.0.0-beta.1'];

    it('lists the releases after the baseline up to the latest, in version order and without prereleases', () => {
        assert.deepEqual(releasesBetween([...versions].reverse(), '3.14.0', '4.0.0'), ['3.14.1', '3.15.0', '4.0.0']);
        assert.deepEqual(releasesBetween(versions, '3.14.0', '3.14.0'), []);
    });

    it('finds the release before one', () => assert.equal(previousRelease(versions, '3.13.0'), '3.9.0'));
});

describe('upstream', () => {
    it('throws when a fetch fails, so a failure never reads as parity', async () => {
        await assert.rejects(fetchRegistry(answer({}, 503)), /503/);
        await assert.rejects(fetchNotes('3.15.0', '', answer({}, 404)), /404/);
        const offline = (async () => Promise.reject(new Error('offline'))) as unknown as typeof fetch;
        await assert.rejects(fetchRegistry(offline), /offline/);
    });

    it('throws on an answer with nothing usable in it', async () => {
        await assert.rejects(fetchRegistry(answer({ 'dist-tags': {}, time: {} })), /no usable latest/);
        await assert.rejects(fetchNotes('3.15.0', '', answer({ body: '' })), /empty/);
    });

    it('throws when GitHub has a release npm does not have yet', async () => {
        await assert.rejects(checkGithubLatest('3.14.0', answer({ tag_name: 'v3.15.0' })), /3\.15\.0/);
        await checkGithubLatest('3.15.0', answer({ tag_name: 'v3.15.0' }));
    });
});

describe('parseNotes', () => {
    it('reads each row of the change tables and skips other tables', () => {
        const notes = parseNotes(NOTES);
        assert.equal(notes.length, 3);
        assert.deepEqual(notes[0], {
            title: 'Added an icon option',
            detail: 'A new `$theme-accordion-icon-position` setting. Teams should check.',
            packages: ['usa-accordion', 'uswds-core'],
            breaking: true,
            accessibility: true,
            markup: true,
        });
    });
});

describe('package comparison', () => {
    it('puts a style rule down to the component it styles', () => {
        const packages = ['usa-input', 'usa-input-mask', 'usa-table', 'usa-prose'];
        assert.deepEqual(selectorPackages('.usa-prose > .usa-table--borderless th', packages), [
            'usa-prose',
            'usa-table',
        ]);
        assert.deepEqual(selectorPackages('.usa-input-mask__box', packages), ['usa-input-mask']);
        assert.deepEqual(selectorPackages('.usa-inputs', packages), []);
    });

    it('ignores comments, imports and formatting in scripts', () => {
        assert.equal(
            scriptText(`const keymap = require("receptor/keymap");\n// note\nrun('a',\n  1);`),
            scriptText('const keymap = require("../keymap");\nrun("a", 1);'),
        );
        assert.notEqual(scriptText('run(1);'), scriptText('run(2);'));
    });

    it('names the USWDS component a package belongs to', () => {
        assert.equal(packageComponent('usa-sidenav'), 'Side navigation');
        assert.equal(packageComponent('usa-input-prefix-suffix'), 'Input prefix/suffix');
        assert.equal(packageComponent('usa-hero'), undefined);
    });
});

describe('releaseDelta', () => {
    it('sorts notes into categories and names the component a shared-code note is about', () => {
        const deltas = releaseDelta('3.15.0', parseNotes(NOTES), diff());
        assert.deepEqual(
            deltas.map(({ category, uswds }) => [category, uswds]),
            [
                ['settings-markup', ['Accordion']],
                ['component', ['Breadcrumb']],
                ['settings-markup', ['Language selector']],
            ],
        );
    });

    it('adds what the notes leave out, and nothing twice', () => {
        const deltas = releaseDelta(
            '3.15.0',
            parseNotes(NOTES),
            diff({
                changed: new Map([
                    ['usa-breadcrumb', new Set<'script' | 'styles'>(['styles'])],
                    ['usa-language-selector', new Set<'script' | 'styles'>(['script'])],
                    ['usa-search', new Set<'script' | 'styles'>(['script'])],
                ]),
                settings: [
                    { name: 'theme-accordion-icon-position', before: null, after: '"start"' },
                    { name: 'theme-color-ink', before: '"gray-90"', after: '"gray-80"' },
                ],
            }),
        );
        assert.deepEqual(
            deltas.slice(3).map(({ category, title }) => [category, title]),
            [
                ['component', 'Search script changed without a release note'],
                ['token', 'Setting $theme-color-ink changed'],
            ],
        );
    });

    it('asks for a manual read when the notes have no change table', () => {
        assert.equal(releaseDelta('3.15.0', [], diff())[0].title, 'Release notes to read by hand');
    });
});

describe('classify', () => {
    const run = (overrides: Partial<PackageDiff>, ours: Partial<Ptrn>, decisions: Record<string, Decision> = {}) =>
        classify(releaseDelta('3.15.0', parseNotes(NOTES), diff(overrides)), ptrn(ours), decisions).slice(3);

    it('covers a token, icon or component only when ptrn has the same thing', () => {
        const change = {
            tokens: [{ name: 'usa.color.red.5', before: '#111111', after: '#222222' }],
            icons: [{ name: 'bed.svg', before: null, after: '<svg/>' }],
            added: ['usa-tag'],
        };
        const outcome = (items: Item[]) => items.map((item) => item.classification);
        assert.deepEqual(outcome(run(change, {})), ['outstanding', 'outstanding', 'outstanding']);
        const same = {
            tokens: new Map([['usa.color.red.5', '#222222']]),
            icons: new Map([['bed.svg', '<svg/>']]),
            components: new Map([['Tag', ['Tag']]]),
        };
        assert.deepEqual(outcome(run(change, same)), ['covered', 'covered', 'covered']);
    });

    it('leaves a change it cannot compare outstanding until there is a decision', () => {
        const deltas = releaseDelta('3.15.0', parseNotes(NOTES), diff());
        assert.ok(classify(deltas, ptrn(), {}).every((item) => item.classification === 'outstanding'));
        const decisions = { '3.15.0/breadcrumbs-wrap': { classification: 'covered', reason: 'They do.' } } as const;
        assert.equal(classify(deltas, ptrn(), decisions)[1].classification, 'covered');
    });

    it('rejects a decision for no change, without a reason, or out of scope without an approver', () => {
        const decide = (id: string, decision: Decision) => () => run({}, {}, { [id]: decision });
        assert.throws(decide('3.15.0/nothing', { classification: 'covered', reason: 'x' }), /no such/);
        assert.throws(decide('3.15.0/breadcrumbs-wrap', { classification: 'covered', reason: '' }), /reason/);
        assert.throws(decide('3.15.0/breadcrumbs-wrap', { classification: 'out-of-scope', reason: 'x' }), /approvedBy/);
        assert.doesNotThrow(decide('3.1.0/older', { classification: 'covered', reason: 'x' }));
    });
});

describe('planGithub', () => {
    const items = classify(releaseDelta('3.15.0', parseNotes(NOTES), diff()), ptrn(), {});
    const time = { '3.14.0': '2026-08-18T00:00:00Z', '3.15.0': '2027-01-01T00:00:00Z' };
    const report = buildReport({
        baseline: '3.14.0',
        previous: '3.13.0',
        latest: '3.15.0',
        releases: [releaseInfo('3.14.0', time), releaseInfo('3.15.0', time)],
        items,
    });
    const empty: Existing = { labels: [], milestones: [], issues: [] };

    /** The repository after every planned action has been carried out. */
    function apply(existing: Existing): Existing {
        const next = structuredClone(existing);
        for (const action of planGithub(report, existing).actions) {
            const number = next.issues.length + next.milestones.length + 1;
            if (action.type === 'create-label') next.labels.push(action.name);
            if (action.type === 'create-milestone')
                next.milestones.push({ ...action, number, state: 'open', open_issues: 3 });
            if (action.type === 'create-issue')
                next.issues.push({ ...action, number, state: 'open', labels: [action.label] });
        }
        return next;
    }

    it('plans one milestone for the release and one labelled issue for each outstanding item', () => {
        const { actions } = planGithub(report, empty);
        assert.deepEqual(
            actions.filter((action) => action.type === 'create-milestone').map((action) => action.title),
            ['USWDS 3.15.0'],
        );
        assert.deepEqual(
            actions
                .filter((action) => action.type === 'create-issue')
                .map(({ title, milestone }) => [title, milestone]),
            items.map((item) => [issueTitle(item), 'USWDS 3.15.0']),
        );
    });

    it('plans nothing on a second run', () => assert.deepEqual(planGithub(report, apply(empty)).actions, []));

    it('updates an issue that has drifted and keeps what people wrote in it', () => {
        const existing = apply(empty);
        existing.issues[0].body = `<!-- uswds-parity:start -->old<!-- uswds-parity:end -->\n\nMy note`;
        const { actions } = planGithub(report, existing);
        assert.equal(actions.length, 1);
        assert.equal(actions[0].type, 'update-issue');
        assert.ok('body' in actions[0] && actions[0].body.endsWith('My note') && !actions[0].body.includes('old'));
    });

    it('closes a milestone only when its issues are closed and nothing is outstanding', () => {
        const milestone = { number: 1, title: 'USWDS 3.13.0', state: 'open' as const, description: '', open_issues: 1 };
        const closes = (open: number, title = milestone.title) =>
            planGithub(report, { ...empty, milestones: [{ ...milestone, title, open_issues: open }] }).actions.some(
                (action) => action.type === 'close-milestone',
            );
        assert.equal(closes(1), false);
        assert.equal(closes(0), true);
        assert.equal(closes(0, 'USWDS 3.15.0'), false);
        assert.equal(closes(0, 'Launch'), false);
    });

    it('keeps the baseline from moving past outstanding items or an unchecked release', () => {
        assert.equal(parityBlockers(report, '3.15.0').length, 3);
        assert.equal(parityBlockers(report, '3.16.0').length, 1);
        const done = { ...report, items: items.map((item) => ({ ...item, classification: 'covered' as const })) };
        assert.deepEqual(parityBlockers(done, '3.15.0'), []);
    });
});

describe('the committed report', () => {
    const report = readReport();
    const repo = path.resolve(import.meta.dirname, '../../../..');

    it('is for the baseline in tokens/uswds.json', () => assert.equal(report.baseline, baselineVersion()));

    it('carries the recorded decisions and matches its markdown', async () => {
        const decisions = readDecisions();
        for (const item of report.items) {
            const decision = decisions[item.id];
            if (!decision) continue;
            assert.equal(item.classification, decision.classification, item.id);
            assert.equal(item.reason, decision.reason, item.id);
        }
        for (const [file, text] of Object.entries(await renderFiles(report)))
            assert.equal(fs.readFileSync(file, 'utf8'), text, `${file}: run npm run uswds:parity -- --write`);
    });

    it('agrees with the versions the notice and the icons README state', () => {
        for (const file of ['NOTICE.md', 'packages/icons/README.md']) {
            const [, version] = fs.readFileSync(path.join(repo, file), 'utf8').match(/version (\d+\.\d+\.\d+)/) ?? [];
            assert.equal(version, report.baseline, `${file} states another USWDS version`);
        }
    });
});
