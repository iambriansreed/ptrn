import { jest } from '@jest/globals';
import { act } from 'react';
import { spec } from './spec';
import { ValidationChecklist, ValidationRequirement, meetsRequirement } from '.';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const requirements: ValidationRequirement[] = [
    { label: 'One uppercase letter', test: /[A-Z]/ },
    { label: 'One number', test: /\d/g },
    { label: 'At least 8 characters', test: (value) => value.length >= 8 },
];

const status = () => document.querySelector('[data-validation-checklist-status]');

describeBehaviors(spec, {
    'renders-requirements': () => {
        render(<ValidationChecklist heading="Code requirements" id="code" requirements={requirements} value="" />);

        const list = screen.getByRole('list', { name: 'Code requirements' });
        expect(list).toHaveAttribute('id', 'code-validation-checklist');
        expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
            'One uppercase letter, not met',
            'One number, not met',
            'At least 8 characters, not met',
        ]);
    },
    'marks-met': () => {
        render(<ValidationChecklist id="code" requirements={requirements} value="Abc1" />);

        const items = screen.getAllByRole('listitem');
        expect(items[0]).toHaveAttribute('data-met');
        expect(items[0]).toHaveTextContent('One uppercase letter, met');
        expect(items[1]).toHaveAttribute('data-met');
        expect(items[2]).not.toHaveAttribute('data-met');
        // A global expression gives the same answer every time.
        expect(meetsRequirement(requirements[1], 'a1')).toBe(true);
        expect(meetsRequirement(requirements[1], 'a1')).toBe(true);
    },
    'announces-after-pause': () => {
        jest.useFakeTimers();
        try {
            const { rerender } = render(<ValidationChecklist id="code" requirements={requirements} value="" />);
            act(() => jest.advanceTimersByTime(2000));
            expect(status()).toHaveTextContent('');

            rerender(<ValidationChecklist id="code" requirements={requirements} value="A1" />);
            act(() => jest.advanceTimersByTime(1100));
            expect(status()).toHaveTextContent('2 of 3 requirements met');
        } finally {
            jest.useRealTimers();
        }
    },
    'axe-clean': hasNoBasicA11yIssues(<ValidationChecklist id="code" requirements={requirements} value="A1" />),
});
