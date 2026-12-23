/**
 * Reads the primitive tokens on both sides of a USWDS comparison: the Sass token sources of an extracted `@uswds/uswds`
 * package, and the literal `usa.*` tokens in ptrn's `tokens/`. Shared by the weekly cross-check (uswds-check.ts) and
 * the version parity checker (uswds-parity/).
 */
import fs from 'node:fs';
import path from 'node:path';

import { ColorValue, DimensionValue, Manifest, round } from './dtcg.js';

export const TOKENS_DIR = path.resolve(import.meta.dirname, '..', 'tokens');

/** The record of the USWDS release ptrn is synced to. Its `core` is the only place the baseline version is set. */
export const BASELINE_FILE = path.join(TOKENS_DIR, 'uswds.json');

export function baselineVersion(file = BASELINE_FILE): string {
    const { core } = JSON.parse(fs.readFileSync(file, 'utf8')) as { core?: string };
    if (!core || !/^\d+\.\d+\.\d+$/.test(core)) throw new Error(`${file} has no USWDS release in "core"`);
    return core;
}

// --- USWDS sources -------------------------------------------------------------------------------------------------

/** A Sass map literal as nested plain objects; values stay as source text. */
export type SassMap = { [key: string]: SassMap | string };

/** Parses `$name: ( key: value, "key": ( ... ), );` declarations out of a token source file. */
export function parseSassMaps(scss: string): { [name: string]: SassMap } {
    const text = scss.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const maps: { [name: string]: SassMap } = {};
    for (const match of text.matchAll(/\$([a-z0-9-]+)\s*:\s*\(/g)) {
        let depth = 0;
        let i = match.index! + match[0].length - 1;
        for (; i < text.length; i++) {
            if (text[i] === '(') depth++;
            else if (text[i] === ')' && --depth === 0) break;
        }
        maps[match[1]] = parseMap(text.slice(match.index! + match[0].length, i));
    }
    return maps;
}

function parseMap(body: string): SassMap {
    const map: SassMap = {};
    let depth = 0;
    let start = 0;
    const entries: string[] = [];
    for (let i = 0; i < body.length; i++) {
        const char = body[i];
        if (char === '(') depth++;
        else if (char === ')') depth--;
        else if (char === ',' && depth === 0) {
            entries.push(body.slice(start, i));
            start = i + 1;
        }
    }
    entries.push(body.slice(start));
    for (const entry of entries) {
        const colon = entry.indexOf(':');
        if (colon < 0) continue;
        const key = entry.slice(0, colon).trim().replace(/^"|"$/g, '');
        const value = entry.slice(colon + 1).trim();
        if (!key) continue;
        map[key] = value.startsWith('(') ? parseMap(value.slice(1, value.lastIndexOf(')'))) : value;
    }
    return map;
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');

/** A USWDS color literal (`#rrggbb`, `#rgb`, `rgba(r, g, b, a)`, `white`, `black`, `transparent`) as ptrn writes it. */
function cssColor(text: string): string | null {
    const named: { [name: string]: string } = { white: '#ffffff', black: '#000000' };
    const hex = (named[text] ?? text).match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
        const digits = hex[1].length === 3 ? [...hex[1]].map((d) => d + d).join('') : hex[1];
        return `#${digits.toLowerCase()}`;
    }
    const rgba = text.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)$/);
    if (rgba) {
        const [r, g, b] = [rgba[1], rgba[2], rgba[3]].map(Number);
        const alpha = rgba[4] === undefined ? 1 : Number(rgba[4]);
        return `#${hex2(r)}${hex2(g)}${hex2(b)}${alpha === 1 ? '' : ` / ${round(alpha, 4)}`}`;
    }
    if (text === 'transparent') return 'transparent';
    return null;
}

/** `usa.color.<family>.<grade>[v]` to its value, from every `$system-color-*` map plus the global colors. */
export function uswdsColors(dir: string) {
    const colors = new Map<string, string>();
    const colorDir = path.join(dir, 'packages/uswds-core/src/styles/tokens/color');
    for (const file of fs.readdirSync(colorDir)) {
        if (!file.startsWith('_') || file === '_index.scss') continue;
        const maps = parseSassMaps(fs.readFileSync(path.join(colorDir, file), 'utf8'));
        for (const [name, map] of Object.entries(maps)) {
            if (name === 'tokens-color-global') {
                for (const [key, value] of Object.entries(map)) {
                    const color = typeof value === 'string' ? cssColor(value) : null;
                    if (color) colors.set(`usa.color.${key}`, color);
                }
                continue;
            }
            if (!name.startsWith('system-color-')) continue;
            for (const [family, grades] of Object.entries(map)) {
                if (typeof grades === 'string') continue;
                const add = (grade: string, value: SassMap | string, suffix: string) => {
                    const color = typeof value === 'string' ? cssColor(value) : null;
                    if (color) colors.set(`usa.color.${family}.${grade}${suffix}`, color);
                };
                for (const [grade, value] of Object.entries(grades)) {
                    if (grade === 'vivid' && typeof value !== 'string') {
                        for (const [vividGrade, vividValue] of Object.entries(value)) add(vividGrade, vividValue, 'v');
                    } else {
                        add(grade, value, '');
                    }
                }
            }
        }
    }
    return colors;
}

/** `usa.spacing.<unit>` to pixels, from `$system-spacing` (`spacing-multiple(n)` is n × 8px). Negatives are skipped. */
export function uswdsSpacing(dir: string) {
    const spacing = new Map<string, string>();
    const file = path.join(dir, 'packages/uswds-core/src/styles/tokens/units/spacing.scss');
    const { 'system-spacing': map } = parseSassMaps(fs.readFileSync(file, 'utf8'));
    for (const group of Object.values(map ?? {})) {
        if (typeof group === 'string') continue;
        for (const [unit, value] of Object.entries(group)) {
            if (typeof value !== 'string' || unit.includes('neg-prefix')) continue;
            const multiple = value.match(/^spacing-multiple\((-?[\d.]+)\)$/);
            const px = multiple ? `${round(Number(multiple[1]) * 8)}px` : value.match(/^-?[\d.]+px$/) ? value : null;
            if (px) spacing.set(`usa.spacing.${unit}`, px);
        }
    }
    return spacing;
}

/** `usa.font-size.<step>` to pixels, from `$system-type-scale`. */
export function uswdsTypeScale(dir: string) {
    const sizes = new Map<string, string>();
    const file = path.join(dir, 'packages/uswds-core/src/styles/tokens/font/type-scale.scss');
    const { 'system-type-scale': map } = parseSassMaps(fs.readFileSync(file, 'utf8'));
    for (const [step, value] of Object.entries(map ?? {})) {
        if (typeof value === 'string' && /^[\d.]+px$/.test(value)) sizes.set(`usa.font-size.${step}`, value);
    }
    return sizes;
}

// --- ptrn tokens ----------------------------------------------------------------------------------------------------

type Token = { $type?: string; $value: unknown; $extensions: { ptrn: { css: string; figma: string } } };
type Group = { [key: string]: Group | Token };

/** Every literal `usa.*` primitive in the default-mode token files, keyed by its path below the collection. */
export function ptrnPrimitives(tokensDir = TOKENS_DIR) {
    const manifest: Manifest = JSON.parse(fs.readFileSync(path.join(tokensDir, 'manifest.json'), 'utf8'));
    const primitives = new Map<string, { value: string; css: string }>();
    const walk = (node: Group, trail: string[]) => {
        for (const [key, value] of Object.entries(node)) {
            if (key.startsWith('$')) continue;
            if (value && typeof value === 'object' && '$value' in value) {
                const token = value as Token;
                const tokenPath = [...trail, key].join('.');
                if (!tokenPath.startsWith('usa.') || typeof token.$value === 'string') continue;
                const text = literal(token);
                if (text && !primitives.has(tokenPath))
                    primitives.set(tokenPath, { value: text, css: token.$extensions.ptrn.css });
            } else {
                walk(value as Group, [...trail, key]);
            }
        }
    };
    for (const collection of manifest.collections) {
        const file = collection.file ?? collection.files![collection.defaultMode ?? Object.keys(collection.files!)[0]];
        const document: Group = JSON.parse(fs.readFileSync(path.join(tokensDir, file), 'utf8'));
        const group = document[collection.slug];
        if (group && !('$value' in group)) walk(group as Group, []);
    }
    return primitives;
}

function literal(token: Token): string | null {
    if (token.$type === 'color') {
        const { hex, alpha } = token.$value as ColorValue;
        return `${hex}${alpha === 1 ? '' : ` / ${round(alpha, 4)}`}`;
    }
    if (token.$type === 'dimension') {
        const { value, unit } = token.$value as DimensionValue;
        return `${round(value)}${unit}`;
    }
    return null;
}
