import { jest } from '@jest/globals';
import { act } from 'react';
import { spec } from './spec';
import { CharacterCount, characterCountHintId, characterCountMessage } from '.';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render } from '-/rtl/util';

const root = () => document.querySelector('[data-ptrn-utility="character-count"]') as HTMLElement;
const message = () => root().querySelector('[data-character-count-message]');
const status = () => root().querySelector('[data-character-count-status]');

describeBehaviors(spec, {
    message: () => {
        expect(characterCountMessage(0, 50)).toBe('50 characters allowed');
        expect(characterCountMessage(1, 1)).toBe('0 characters left');
        expect(characterCountMessage(49, 50)).toBe('1 character left');
        expect(characterCountMessage(53, 50)).toBe('3 characters over limit');

        render(<CharacterCount id="count" maxLength={10} value="hello" />);
        expect(message()).toHaveTextContent('5 characters left');
        expect(message()).toHaveAttribute('aria-hidden', 'true');
    },
    'over-limit': () => {
        const { rerender } = render(<CharacterCount id="count" maxLength={5} value="hello" />);
        expect(root()).not.toHaveAttribute('data-over');

        rerender(<CharacterCount id="count" maxLength={5} value="hello!" />);
        expect(root()).toHaveAttribute('data-over');
        expect(message()).toHaveTextContent('1 character over limit');
    },
    hint: () => {
        render(<CharacterCount id="count" maxLength={25} value="" />);
        const hint = document.getElementById(characterCountHintId('count'));
        expect(hint).toHaveTextContent('You can enter up to 25 characters');
    },
    'announces-after-pause': () => {
        jest.useFakeTimers();
        try {
            const { rerender } = render(<CharacterCount id="count" maxLength={10} value="" />);
            act(() => jest.advanceTimersByTime(2000));
            expect(status()).toHaveTextContent('');

            rerender(<CharacterCount id="count" maxLength={10} value="abc" />);
            act(() => jest.advanceTimersByTime(500));
            expect(status()).toHaveTextContent('');

            act(() => jest.advanceTimersByTime(600));
            expect(status()).toHaveTextContent('7 characters left');
        } finally {
            jest.useRealTimers();
        }
    },
    'axe-clean': hasNoBasicA11yIssues(<CharacterCount id="count" maxLength={10} value="abc" />),
});
