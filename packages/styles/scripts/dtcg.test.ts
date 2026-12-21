import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { TokenValue, valueFromCss, valueToCss } from './dtcg.js';

const noReference = (path: string): string => {
    throw new Error(`unexpected reference {${path}}`);
};
const css = (type: string, $value: unknown) => valueToCss({ $value }, type, noReference);

const weightToken = { figma: '#-theme/font-weight/bold', css: '--theme-font-weight-bold' };
const focusToken = { figma: '#-theme/global/focus-style', css: '--theme-global-focus-style' };

describe('valueToCss for a font weight', () => {
    // The kit's font weight variables hold Figma style names ("bold"), and `font-weight: "bold"` is invalid CSS.
    it('writes a weight name as its CSS number', () => {
        assert.equal(css('fontWeight', 'thin'), '100');
        assert.equal(css('fontWeight', 'extra light'), '200');
        assert.equal(css('fontWeight', 'light'), '300');
        assert.equal(css('fontWeight', 'regular'), '400');
        assert.equal(css('fontWeight', 'normal'), '400');
        assert.equal(css('fontWeight', 'medium'), '500');
        assert.equal(css('fontWeight', 'semi bold'), '600');
        assert.equal(css('fontWeight', 'bold'), '700');
        assert.equal(css('fontWeight', 'extra bold'), '800');
        assert.equal(css('fontWeight', 'black'), '900');
        assert.equal(css('fontWeight', 'heavy'), '900');
    });

    it('accepts a name with spaces, hyphens or neither, in any case', () => {
        assert.equal(css('fontWeight', 'Extra Bold'), '800');
        assert.equal(css('fontWeight', 'extra-bold'), '800');
        assert.equal(css('fontWeight', 'ExtraBold'), '800');
        assert.equal(css('fontWeight', 'SEMIBOLD'), '600');
    });

    it('writes a numeric weight as is', () => {
        assert.equal(css('fontWeight', 700), '700');
    });

    it('throws on a name it does not know', () => {
        assert.throws(() => css('fontWeight', 'chunky'), /unknown font weight "chunky"/);
        assert.throws(() => css('fontWeight', 'constructor'), /unknown font weight "constructor"/);
    });
});

describe('valueToCss for a string', () => {
    // `outline-style: "solid"` is invalid CSS; a keyword has to be written bare.
    it('writes a plain identifier without quotes', () => {
        assert.equal(css('string', 'solid'), 'solid');
        assert.equal(css('string', 'medium'), 'medium');
        assert.equal(css('string', 'extra-large'), 'extra-large');
    });

    it('quotes anything that is not a plain identifier', () => {
        assert.equal(css('string', 'Solid'), '"Solid"');
        assert.equal(css('string', 'two words'), '"two words"');
        assert.equal(css('string', 'size-2'), '"size-2"');
        assert.equal(css('string', '-medium'), '"-medium"');
        assert.equal(css('string', ''), '""');
    });

    it('still quotes a font family', () => {
        assert.equal(css('fontFamily', 'georgia'), '"georgia"');
    });
});

describe('valueFromCss reads back what valueToCss writes', () => {
    const roundTrip = (token: TokenValue & { $type: string }, names: { figma: string; css: string }) => {
        const text = css(token.$type, token.$value);
        const read = valueFromCss(text, names);
        assert.ok(read, `${text} has a type`);
        assert.equal(css(read.$type!, read.$value), text, `${text} is written the same way again`);
        return read;
    };

    it('reads a number on a font weight token as a fontWeight', () => {
        assert.deepEqual(valueFromCss('700', weightToken), { $type: 'fontWeight', $value: 700 });
        assert.deepEqual(roundTrip({ $type: 'fontWeight', $value: 'extra bold' }, weightToken), {
            $type: 'fontWeight',
            $value: 800,
        });
        assert.deepEqual(
            valueFromCss('700', { figma: 'Heading / XL (font weight)', css: '--heading-xl-font-weight' }),
            { $type: 'fontWeight', $value: 700 },
            "a text style's weight",
        );
    });

    it('reads a number on any other token as a number', () => {
        assert.deepEqual(valueFromCss('1.5', { figma: 'line-height/3', css: '--line-height-3' }), {
            $type: 'number',
            $value: 1.5,
        });
    });

    it('reads a bare identifier on a string token as a string', () => {
        assert.deepEqual(valueFromCss('solid', focusToken), { $type: 'string', $value: 'solid' });
        assert.deepEqual(roundTrip({ $type: 'string', $value: 'solid' }, focusToken), {
            $type: 'string',
            $value: 'solid',
        });
    });

    it('reads a quoted string back with its quotes kept', () => {
        assert.deepEqual(roundTrip({ $type: 'string', $value: 'two words' }, focusToken), {
            $type: 'string',
            $value: 'two words',
        });
    });

    it('reads a quoted weight name from an older export as a fontWeight', () => {
        assert.deepEqual(valueFromCss('"bold"', weightToken), { $type: 'fontWeight', $value: 'bold' });
    });

    it('does not read a bare identifier on a font family or weight token as a string', () => {
        assert.equal(valueFromCss('bold', weightToken), null);
        assert.equal(
            valueFromCss('georgia', { figma: '!-usa/font-family/serif', css: '--usa-font-family-serif' }),
            null,
        );
    });
});
