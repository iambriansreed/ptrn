/**
 * Compares upstream changes with ptrn. Tokens, icons, and added or removed components are compared directly. Nothing in
 * the repo can prove the rest (a style, markup or behavior change), so those stay outstanding until someone records a
 * decision in uswds-parity/decisions.json. Nothing is ever put out of scope without one.
 */
import fs from 'node:fs';
import path from 'node:path';

import { ptrnPrimitives } from '../uswds-core.js';
import { CLASSIFICATIONS, Decision, Delta, Item } from './types.js';

const REPO = path.resolve(import.meta.dirname, '../../../..');

/** What ptrn has, read from the sources the site and the packages are built from. */
export type Ptrn = {
    /** USWDS component name to the ptrn components tagged `@uswds` with it. */
    components: Map<string, string[]>;
    /** `usa.*` token path to its value. */
    tokens: Map<string, string>;
    /** Theme custom property to its value in the built default theme. */
    theme: Map<string, string>;
    /** Icon file name to its SVG. */
    icons: Map<string, string>;
};

export function readPtrn(repo = REPO): Ptrn {
    const components = new Map<string, string[]>();
    const folder = path.join(repo, 'packages/react/src/components');
    for (const name of fs.readdirSync(folder)) {
        const file = path.join(folder, name, `${name}.tsx`);
        if (!fs.existsSync(file)) continue;
        for (const [, names] of fs.readFileSync(file, 'utf8').matchAll(/^ \* @uswds (.+)$/gm))
            for (const uswds of names.split(',').map((part) => part.trim()))
                components.set(uswds, [...(components.get(uswds) ?? []), name]);
    }
    if (!components.size) throw new Error(`No @uswds tags found under ${folder}`);

    const css = fs.readFileSync(path.join(repo, 'packages/styles/themes/default.css'), 'utf8');
    const iconDir = path.join(repo, 'packages/icons/assets/uswds');
    return {
        components,
        tokens: new Map([...ptrnPrimitives()].map(([token, { value }]) => [token, value])),
        theme: new Map(
            [...css.matchAll(/^\s*(--theme-[a-z\d-]+): ([^;]+);/gm)].map(([, name, value]) => [name, value]),
        ),
        icons: new Map(fs.readdirSync(iconDir).map((f) => [f, fs.readFileSync(path.join(iconDir, f), 'utf8')])),
    };
}

/** Ptrn's value for a USWDS theme color setting, as the USWDS system token it aliases (`blue-60v`). */
function themeColor(setting: string, theme: Ptrn['theme']) {
    const name = setting.replace(/^theme-color-/, '');
    const value = theme.get(`--theme-color-${name}`) ?? theme.get(`--theme-color-${name}-medium`);
    return value?.match(/^var\(--usa-color-([a-z\d-]+)\)$/)?.[1];
}

type Verdict = Pick<Item, 'classification' | 'reason'>;
const verdict = (ok: boolean, yes: string, no: string): Verdict =>
    ok ? { classification: 'covered', reason: yes } : { classification: 'outstanding', reason: no };

function compare(delta: Delta, ptrn: Ptrn): Verdict {
    const { compare: subject } = delta;
    if (subject?.kind === 'token') {
        const ours = ptrn.tokens.get(subject.path);
        if (subject.value === null)
            return verdict(ours === undefined, 'ptrn does not have it.', `ptrn still has it, as ${ours}.`);
        if (ours === undefined) return verdict(false, '', 'ptrn has no token with this name.');
        return verdict(ours === subject.value, 'ptrn has the same value.', `ptrn has ${ours}.`);
    }
    if (subject?.kind === 'icon') {
        const ours = ptrn.icons.get(subject.file);
        if (subject.svg === null) return verdict(!ours, 'ptrn does not have it.', '@ptrn/icons still has it.');
        if (!ours) return verdict(false, '', '@ptrn/icons does not have it.');
        return verdict(ours === subject.svg, '@ptrn/icons has the same file.', '@ptrn/icons has the older drawing.');
    }
    if (subject?.kind === 'component') {
        const name = delta.uswds[0];
        const ours = (name && ptrn.components.get(name)) || [];
        if (delta.change === 'removed')
            return verdict(!ours.length, 'No ptrn component maps to it.', `${ours.join(', ')} still maps to it.`);
        const missing = name ? 'No ptrn component maps to it.' : `${subject.package} is not in uswdsPages.ts yet.`;
        return verdict(ours.length > 0, `${ours.join(', ')} maps to it.`, missing);
    }
    if (subject?.kind === 'setting' && subject.value && subject.name.startsWith('theme-color-')) {
        const ours = themeColor(subject.name, ptrn.theme);
        if (ours)
            return verdict(`"${ours}"` === subject.value, `ptrn's default theme has ${ours}.`, `ptrn has ${ours}.`);
    }
    return { classification: 'outstanding', reason: 'Not reviewed yet.' };
}

/** Throws on a decision that names no item, has no reason, or puts something out of scope without an approver. */
export function checkDecisions(decisions: Record<string, Decision>, deltas: Delta[]) {
    const releases = new Set(deltas.map((delta) => delta.release));
    const ids = new Set(deltas.map((delta) => delta.id));
    for (const [id, { classification, reason, approvedBy }] of Object.entries(decisions)) {
        if (!CLASSIFICATIONS.includes(classification)) throw new Error(`${id}: unknown classification`);
        if (!reason?.trim()) throw new Error(`${id}: a decision needs a reason`);
        if (classification === 'out-of-scope' && !approvedBy)
            throw new Error(`${id}: out of scope needs approvedBy, the person who agreed to it`);
        // Decisions for releases outside this run (older ones, or a replay from another baseline) are kept as history.
        if (releases.has(id.split('/')[0]) && !ids.has(id)) throw new Error(`${id}: no such USWDS change`);
    }
}

export function classify(deltas: Delta[], ptrn: Ptrn, decisions: Record<string, Decision>): Item[] {
    checkDecisions(decisions, deltas);
    return deltas.map((delta) => {
        const { compare: _subject, ...rest } = delta;
        const decision = decisions[delta.id];
        const { classification, reason } = decision ?? compare(delta, ptrn);
        const components = delta.uswds.flatMap((name) => ptrn.components.get(name) ?? []);
        return { ...rest, ptrn: [...new Set(components)].sort(), classification, reason };
    });
}
