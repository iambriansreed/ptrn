/** Turns one release's notes and package comparison into a single list of changes, each counted once. */
import { USWDS_PAGES } from '../../../react/uswdsPages.js';
import { Note } from './notes.js';
import { PackageDiff } from './package-diff.js';
import { Category, Delta } from './types.js';

/** USWDS packages whose folder is not the name of their page. The rest are found from the page's address. */
const PACKAGE_PAGES: Record<string, string> = {
    'usa-input': 'Text input',
    'usa-layout-grid': 'Grid',
    'usa-nav': 'Header',
    'usa-radio': 'Radio buttons',
    'usa-range': 'Range slider',
    'usa-sidenav': 'Side navigation',
    'usa-textarea': 'Text input',
};

/** The USWDS component a package belongs to, or undefined for one with no page, such as `usa-hero`. */
export function packageComponent(pkg: string): string | undefined {
    if (PACKAGE_PAGES[pkg]) return PACKAGE_PAGES[pkg];
    const slug = pkg.replace(/^usa-/, '');
    return Object.keys(USWDS_PAGES).find((name) => USWDS_PAGES[name].endsWith(`/${slug}/`));
}

const readable = (pkg: string) => packageComponent(pkg) ?? pkg;
const slugify = (text: string) =>
    text
        .toLowerCase()
        .replace(/[^a-z\d]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 80)
        .replace(/-$/, '');
const unique = <T>(list: T[]) => [...new Set(list)];

/** Whether any note is about these packages, by its Package column or, for a uswds-core note, by its text. */
const announced = (notes: Note[], packages: string[]) =>
    notes.some(
        (note) =>
            packages.some((pkg) => note.packages.includes(pkg)) ||
            (note.packages.includes('uswds-core') &&
                packages.some((pkg) => {
                    const name = packageComponent(pkg)?.toLowerCase();
                    return name && `${note.title} ${note.detail}`.toLowerCase().includes(name);
                })),
    );

const describe = (before: string | null, after: string | null) => {
    if (before === null) return `New, with the value ${after}.`;
    if (after === null) return `Removed. It was ${before}.`;
    return `Changed from ${before} to ${after}.`;
};
const kindOf = (before: unknown, after: unknown) =>
    before === null ? ('added' as const) : after === null ? ('removed' as const) : ('changed' as const);

export function releaseDelta(release: string, notes: Note[], diff: PackageDiff): Delta[] {
    const deltas: Delta[] = [];
    const add = (delta: Omit<Delta, 'accessibility' | 'breaking' | 'id' | 'release'> & Partial<Delta>) => {
        let id = `${release}/${slugify(delta.title)}`;
        if (deltas.some((other) => other.id === id)) id += `-${slugify(delta.packages.join('-'))}`;
        if (deltas.some((other) => other.id === id)) throw new Error(`Two USWDS changes share the id ${id}`);
        deltas.push({ breaking: false, accessibility: false, ...delta, id, release });
    };
    const uswds = (packages: string[]) => unique(packages.map(packageComponent).filter((name) => name !== undefined));

    if (!notes.length)
        add({
            category: 'component',
            change: 'changed',
            title: 'Release notes to read by hand',
            detail: 'The notes have no change table this checker can read, so changes they describe may be missing here.',
            source: 'release-notes',
            packages: ['uswds-core'],
            uswds: [],
        });

    for (const note of notes) {
        const setting = /\$theme-[a-z\d-]+/.test(`${note.title} ${note.detail}`);
        const coreOnly = note.packages.every((pkg) => pkg === 'uswds-core');
        // A note about shared code names its component, if any, only in words ("the language selector Escape key").
        const inTitle = coreOnly
            ? Object.keys(USWDS_PAGES).filter((name) => new RegExp(`\\b${name}\\b`, 'i').test(note.title))
            : [];
        const category: Category = note.markup || setting || coreOnly ? 'settings-markup' : 'component';
        add({
            category,
            change: 'changed',
            title: note.title,
            detail: note.detail,
            source: 'release-notes',
            packages: note.packages,
            uswds: unique([...uswds(note.packages), ...inTitle]),
            breaking: note.breaking,
            accessibility: note.accessibility,
        });
    }

    for (const [change, packages] of [
        ['added', diff.added],
        ['removed', diff.removed],
    ] as const)
        for (const pkg of packages)
            add({
                category: 'component',
                change,
                title: `${readable(pkg)} component ${change}`,
                detail: `The ${pkg} package was ${change}.`,
                source: 'package',
                packages: [pkg],
                uswds: uswds([pkg]),
                compare: { kind: 'component', package: pkg },
            });

    for (const [pkg, parts] of diff.changed) {
        const named = unique([...(diff.alongside.get(pkg) ?? []), pkg]);
        if (announced(notes, named)) continue;
        const list = [...parts].sort().join(' and ');
        add({
            category: parts.size === 1 && parts.has('markup') ? 'settings-markup' : 'component',
            change: 'changed',
            title: `${readable(pkg)} ${list} changed without a release note`,
            detail: `The published ${pkg} ${list} differ from the release before, and the notes do not say why.`,
            source: 'package',
            packages: [pkg],
            uswds: uswds([pkg]),
        });
    }

    for (const { name, before, after } of diff.tokens)
        add({
            category: 'token',
            change: kindOf(before, after),
            title: `Token ${name} ${kindOf(before, after)}`,
            detail: describe(before, after),
            source: 'package',
            packages: ['uswds-core'],
            uswds: [],
            compare: { kind: 'token', path: name, value: after },
        });

    const noteText = notes.map((note) => `${note.title} ${note.detail}`).join(' ');
    for (const { name, before, after } of diff.settings) {
        if (new RegExp(`\\$${name}(?![a-z\\d-])`).test(noteText)) continue;
        add({
            // Color, type, spacing and radius settings are USWDS's theme tokens; the rest configure components.
            category: /^theme-(color|font|type|spacing|border-radius)-/.test(name) ? 'token' : 'settings-markup',
            change: kindOf(before, after),
            title: `Setting $${name} ${kindOf(before, after)}`,
            detail: describe(before, after),
            source: 'package',
            packages: ['uswds-core'],
            uswds: [],
            compare: { kind: 'setting', name, value: after },
        });
    }

    for (const { name, before, after } of diff.icons)
        add({
            category: 'icon',
            change: kindOf(before, after),
            title: `Icon ${name.replace(/\.svg$/, '')} ${kindOf(before, after)}`,
            detail: `dist/img/usa-icons/${name} was ${kindOf(before, after)}.`,
            source: 'package',
            packages: ['usa-icon'],
            uswds: ['Icon'],
            compare: { kind: 'icon', file: name, svg: after },
        });

    return deltas;
}
