/**
 * Compares two published `@uswds/uswds` packages, to catch what the release notes leave out. Styles are compared in the
 * compiled stylesheet rather than the Sass, so a refactor that renders the same is not a change.
 */
import fs from 'node:fs';
import path from 'node:path';

import postcss, { AtRule, Rule } from 'postcss';

import { parseSassMaps, uswdsColors, uswdsSpacing, uswdsTypeScale } from '../uswds-core.js';

export type ValueChange = { name: string; before: string | null; after: string | null };
export type PackageDiff = {
    added: string[];
    removed: string[];
    /** Components whose rendered styles, templates or scripts changed, and which of the three. */
    changed: Map<string, Set<'markup' | 'script' | 'styles'>>;
    /** Every package a changed style rule names, by the package it was put down to. */
    alongside: Map<string, Set<string>>;
    tokens: ValueChange[];
    settings: ValueChange[];
    icons: ValueChange[];
};

function changes(before: Map<string, string>, after: Map<string, string>): ValueChange[] {
    return [...new Set([...before.keys(), ...after.keys()])]
        .filter((name) => before.get(name) !== after.get(name))
        .map((name) => ({ name, before: before.get(name) ?? null, after: after.get(name) ?? null }));
}

const componentPackages = (dir: string) =>
    fs.readdirSync(path.join(dir, 'packages')).filter((name) => name.startsWith('usa-'));

/** Each selector's declarations, keyed by its at-rules and the selector. */
function styleRules(dir: string) {
    const rules = new Map<string, string>();
    const css = fs.readFileSync(path.join(dir, 'dist/css/uswds.css'), 'utf8');
    postcss.parse(css).walkDecls((declaration) => {
        const parent = declaration.parent as AtRule | Rule;
        const context: string[] = [];
        for (let node = parent.parent; node && node.type !== 'root'; node = node.parent)
            if (node.type === 'atrule') context.unshift(`@${(node as AtRule).name} ${(node as AtRule).params}`);
        const selectors = parent.type === 'rule' ? (parent as Rule).selectors : [`@${(parent as AtRule).name}`];
        for (const selector of selectors) {
            const key = [...context, selector].join(' | ');
            rules.set(key, `${rules.get(key) ?? ''}${declaration.prop}: ${declaration.value}; `);
        }
    });
    return rules;
}

/** The component packages a selector names, last one last: the part of the page the rule styles. */
export function selectorPackages(selector: string, packages: string[]): string[] {
    const longestFirst = [...packages].sort((a, b) => b.length - a.length);
    return [...selector.matchAll(/\.(usa-[a-z\d-]+)/g)]
        .map(([, name]) =>
            longestFirst.find((pkg) => name === pkg || name.startsWith(`${pkg}_`) || name.startsWith(`${pkg}-`)),
        )
        .filter((name) => name !== undefined);
}

/** Drops comments, imports, spacing and quote style: what a formatter or a dependency swap changes. */
export const scriptText = (text: string) =>
    text
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|\s)\/\/[^\n]*/g, '$1')
        .replace(/^\s*import\s[^;]*;/gm, '')
        .replace(/^\s*const [^=;]+= require\([^)]*\);/gm, '')
        .replace(/'/g, '"')
        .replace(/\s+/g, '');

const templateText = (text: string) =>
    text
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s+/g, ' ')
        .trim();

/** A component's own source files by relative path, leaving out its tests, stories and sample content. */
function sources(dir: string, pkg: string, extension: string, normalize: (text: string) => string) {
    const root = path.join(dir, 'packages', pkg);
    const files = new Map<string, string>();
    for (const file of fs.readdirSync(root, { recursive: true, encoding: 'utf8' })) {
        if (!file.endsWith(extension) || /(^|[\\/])(test|content)[\\/]|\.stories\.|\.spec\./.test(file)) continue;
        files.set(file, normalize(fs.readFileSync(path.join(root, file), 'utf8')));
    }
    return files;
}

/** The value of every `$theme-*` setting, as Sass source on one line. */
function themeSettings(dir: string) {
    const settings = new Map<string, string>();
    const folder = path.join(dir, 'packages/uswds-core/src/styles/settings');
    for (const file of fs.readdirSync(folder)) {
        const scss = fs
            .readFileSync(path.join(folder, file), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/[^\n]*/g, '');
        for (const [, name, value] of scss.matchAll(/^\$(theme-[a-z\d-]+)\s*:\s*([^;]*?)\s*!default\s*;/gm))
            settings.set(name, value.replace(/\s+/g, ' ').replace(/,? \)/g, ')').replace(/\( /g, '('));
    }
    return settings;
}

function icons(dir: string) {
    const folder = path.join(dir, 'dist/img/usa-icons');
    const files = fs.readdirSync(folder).filter((file) => file.endsWith('.svg'));
    return new Map(files.map((file) => [file, fs.readFileSync(path.join(folder, file), 'utf8')]));
}

/** The line heights and font stacks, which `uswdsTypeScale` leaves to the kit. */
function typeTokens(dir: string) {
    const tokens = new Map<string, string>();
    const file = path.join(dir, 'packages/uswds-core/src/styles/tokens/font/line-height.scss');
    for (const [map, values] of Object.entries(parseSassMaps(fs.readFileSync(file, 'utf8'))))
        for (const [step, value] of Object.entries(values))
            if (typeof value === 'string') tokens.set(`usa.${map.replace(/^system-/, '')}.${step}`, value);
    return tokens;
}

export function diffPackages(before: string, after: string): PackageDiff {
    const [oldPackages, newPackages] = [componentPackages(before), componentPackages(after)];
    const shared = newPackages.filter((pkg) => oldPackages.includes(pkg));
    const changed: PackageDiff['changed'] = new Map();
    const alongside: PackageDiff['alongside'] = new Map();
    const mark = (pkg: string, part: 'markup' | 'script' | 'styles') =>
        changed.set(pkg, (changed.get(pkg) ?? new Set()).add(part));

    for (const { name } of changes(styleRules(before), styleRules(after))) {
        const named = selectorPackages(name, shared);
        const owner = named.at(-1);
        if (!owner) continue;
        mark(owner, 'styles');
        const others = alongside.get(owner) ?? new Set();
        named.forEach((pkg) => others.add(pkg));
        alongside.set(owner, others);
    }
    for (const pkg of shared) {
        for (const [extension, part, normalize] of [
            ['.twig', 'markup', templateText],
            ['.js', 'script', scriptText],
        ] as const)
            if (changes(sources(before, pkg, extension, normalize), sources(after, pkg, extension, normalize)).length)
                mark(pkg, part);
    }

    const tokens = (dir: string) =>
        new Map([...uswdsColors(dir), ...uswdsSpacing(dir), ...uswdsTypeScale(dir), ...typeTokens(dir)]);
    const [oldTokens, newTokens] = [tokens(before), tokens(after)];
    if (!oldTokens.size || !newTokens.size) throw new Error('No tokens found in the USWDS package: its layout changed');
    const [oldSettings, newSettings] = [themeSettings(before), themeSettings(after)];
    if (!oldSettings.size || !newSettings.size)
        throw new Error('No settings found in the USWDS package: its layout changed');

    return {
        added: newPackages.filter((pkg) => !oldPackages.includes(pkg)),
        removed: oldPackages.filter((pkg) => !newPackages.includes(pkg)),
        changed,
        alongside,
        tokens: changes(oldTokens, newTokens),
        settings: changes(oldSettings, newSettings),
        icons: changes(icons(before), icons(after)),
    };
}
