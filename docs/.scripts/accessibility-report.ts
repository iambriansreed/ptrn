/**
 * Turns the accessibility suite's records into the evidence each component page shows behind its "WCAG passed" tag.
 *
 * `npm run test:a11y` records what axe-core checked on each component's main example, one file per component and theme,
 * in `accessibility-results/<theme>/<slug>.json`. This merges them into `assets/accessibility/<slug>.json`, one file
 * per component with every theme, which the site build copies into `dist`. CI's accessibility jobs upload their records
 * and the docs deploy merges them before building, so the published site shows the run that let it deploy. Locally, run
 * `npm run accessibility:report` after `npm run test:a11y`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { AccessibilityCheck, AccessibilityReport } from '../src/utils/accessibilityReport';

type Rule = { id: string; help: string; helpUrl: string; tags: string[] };
type Result = {
    component: string;
    slug: string;
    theme: string;
    axeVersion: string;
    passes: Rule[];
    incomplete: Rule[];
};

const root = path.join(import.meta.dirname, '..');
const resultsDir = path.join(root, 'accessibility-results');
const outputDir = path.join(root, 'assets', 'accessibility');

const records: Result[] = fs.existsSync(resultsDir)
    ? fs
          .readdirSync(resultsDir, { recursive: true, encoding: 'utf8' })
          .filter((file) => file.endsWith('.json'))
          .map((file) => JSON.parse(fs.readFileSync(path.join(resultsDir, file), 'utf8')))
    : [];

if (!records.length) {
    console.error(
        `No accessibility results in ${path.relative(process.cwd(), resultsDir)}. Run npm run test:a11y first.`,
    );
    process.exit(1);
}

// axe-core tags a rule with the criteria it tests (wcag143 is 1.4.3, wcag1412 is 1.4.12) and their level (wcag2aa,
// wcag21aa and wcag22aa are all level AA).
const criteria = (tags: string[]) =>
    tags.flatMap(
        (tag) =>
            tag
                .match(/^wcag(\d)(\d)(\d+)$/)
                ?.slice(1, 4)
                .join('.') ?? [],
    );
const level = (tags: string[]) =>
    tags
        .map((tag) => tag.match(/^wcag2\d?(a{1,3})$/)?.[1].toUpperCase())
        .find((found): found is AccessibilityCheck['level'] => !!found);
const order = (criterion = '') =>
    criterion
        .split('.')
        .map((part) => part.padStart(3, '0'))
        .join('.');

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

const bySlug = new Map<string, Result[]>();
for (const record of records) bySlug.set(record.slug, [...(bySlug.get(record.slug) ?? []), record]);
for (const [slug, list] of bySlug) {
    const themes = list.map((record) => record.theme).sort();
    const checks = new Map<string, AccessibilityCheck>();
    for (const record of list) {
        for (const [rules, outcome] of [
            [record.passes, 'passed'],
            [record.incomplete, 'review'],
        ] as const) {
            for (const rule of rules) {
                const check = checks.get(rule.id) ?? {
                    id: rule.id,
                    help: rule.help,
                    helpUrl: rule.helpUrl,
                    criteria: criteria(rule.tags),
                    level: level(rule.tags),
                    passed: [],
                    review: [],
                };
                check[outcome].push(record.theme);
                checks.set(rule.id, check);
            }
        }
    }

    const report: AccessibilityReport = {
        component: list[0].component,
        axeVersion: list[0].axeVersion,
        date: new Date().toISOString(),
        commit: process.env.GITHUB_SHA,
        themes,
        checks: [...checks.values()]
            .map((check) => ({ ...check, passed: check.passed.sort(), review: check.review.sort() }))
            .sort(
                (a, b) =>
                    Number(!a.criteria.length) - Number(!b.criteria.length) ||
                    order(a.criteria[0]).localeCompare(order(b.criteria[0])) ||
                    a.help.localeCompare(b.help),
            ),
    };
    fs.writeFileSync(path.join(outputDir, `${slug}.json`), JSON.stringify(report));
}

console.log(`Wrote accessibility reports for ${bySlug.size} components from ${records.length} results.`);
