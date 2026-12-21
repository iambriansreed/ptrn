import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, it } from 'node:test';

import { type Correction, correctTokens, TOKEN_CORRECTIONS } from './correct-tokens.js';

const leaf = (value: string, css: string) => ({ $value: value, $extensions: { ptrn: { css, figma: css } } });

/** A theme file as the plugin exports it: the disabled ladder with the kit's transparent white at the dark end. */
const themeFile = (dark: string) => ({
    'uswds-theme': {
        theme: {
            color: {
                disabled: {
                    light: leaf('{color.usa.color.black-transparent.40}', '--theme-color-disabled-light'),
                    dark: leaf(dark, '--theme-color-disabled-dark'),
                },
            },
        },
    },
});

const CORRECTION: Correction = {
    mode: 'project-theme',
    css: '--theme-color-disabled-dark',
    figma: '{color.usa.color.white-transparent.30}',
    value: '{color.usa.color.black-transparent.70}',
};

let dir: string;
const write = (name: string, data: unknown) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), `${JSON.stringify(data, null, 4)}\n`);
};
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
const quiet = () => {};

beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'correct-tokens-'));
    write('manifest.json', {
        source: { figmaFile: 'Kit', exportedAt: 'today', exporter: 'ptrn Export Tokens', derived: 'a note' },
        collections: [
            {
                name: 'USWDS Theme',
                slug: 'uswds-theme',
                theme: true,
                modes: ['default', 'project-theme'],
                files: {
                    default: 'uswds-theme/default.tokens.json',
                    'project-theme': 'uswds-theme/project-theme.tokens.json',
                },
            },
        ],
    });
    write('uswds-theme/default.tokens.json', themeFile('{color.usa.color.gray-70}'));
    write('uswds-theme/project-theme.tokens.json', themeFile(CORRECTION.figma));
});

describe('correctTokens', () => {
    it('sets the corrected value over the exported one, and leaves every other token alone', () => {
        correctTokens(dir, [CORRECTION], quiet);
        const disabled = read('uswds-theme/project-theme.tokens.json')['uswds-theme'].theme.color.disabled;
        assert.equal(disabled.dark.$value, CORRECTION.value);
        assert.equal(disabled.light.$value, '{color.usa.color.black-transparent.40}');
        const other = read('uswds-theme/default.tokens.json')['uswds-theme'].theme.color.disabled;
        assert.equal(other.dark.$value, '{color.usa.color.gray-70}');
    });

    it('records each correction in the manifest ahead of the derived notes', () => {
        correctTokens(dir, [CORRECTION], quiet);
        const { source } = read('manifest.json');
        assert.equal(
            source.corrected,
            '--theme-color-disabled-dark in uswds-theme/project-theme.tokens.json by scripts/correct-tokens.ts',
        );
        assert.deepEqual(Object.keys(source).slice(-2), ['corrected', 'derived']);
    });

    it('changes nothing on a second run', () => {
        correctTokens(dir, [CORRECTION], quiet);
        const files = ['manifest.json', 'uswds-theme/project-theme.tokens.json'];
        const before = files.map((name) => fs.readFileSync(path.join(dir, name), 'utf8'));
        correctTokens(dir, [CORRECTION], quiet);
        assert.deepEqual(
            files.map((name) => fs.readFileSync(path.join(dir, name), 'utf8')),
            before,
        );
    });

    // A correction must not quietly overwrite a value the kit has since changed on purpose: the build stops so someone
    // checks the new value, and no file is written.
    it('refuses a token whose exported value is neither the one it corrects nor the correction', () => {
        write('uswds-theme/project-theme.tokens.json', themeFile('{color.usa.color.gray-50}'));
        const manifest = fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8');
        assert.throws(() => correctTokens(dir, [CORRECTION], quiet), /gray-50.*white-transparent\.30/);
        assert.equal(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'), manifest);
    });

    it('refuses a token or theme the export does not have', () => {
        assert.throws(
            () => correctTokens(dir, [{ ...CORRECTION, css: '--theme-color-disabled-gone' }], quiet),
            /--theme-color-disabled-gone/,
        );
        assert.throws(() => correctTokens(dir, [{ ...CORRECTION, mode: 'renamed' }], quiet), /renamed/);
    });
});

describe('TOKEN_CORRECTIONS', () => {
    // The committed tokens are what the build last wrote, so each correction has to be in them.
    it('are applied in the committed tokens', () => {
        const tokensDir = path.resolve(import.meta.dirname, '..', 'tokens');
        const manifest = JSON.parse(fs.readFileSync(path.join(tokensDir, 'manifest.json'), 'utf8'));
        for (const { mode, css, value } of TOKEN_CORRECTIONS) {
            const file = `uswds-theme/${mode}.tokens.json`;
            const text = fs.readFileSync(path.join(tokensDir, file), 'utf8');
            assert.ok(text.includes(`"$value": "${value}"`), `${css} in ${file}`);
            assert.ok(manifest.source.corrected.includes(`${css} in ${file}`), `${css} in the manifest`);
        }
    });
});
