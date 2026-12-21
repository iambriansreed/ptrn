import { createRef } from 'react';
import { Flag } from './Flag';
import { CODES } from './codes';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render } from '-/rtl/util';

const flag = () => document.querySelector('[data-ptrn="flag"]') as HTMLElement;

describe('Flag (RTL)', () => {
    // Every flag used to be named by its code, which a screen reader spells out letter by letter.
    it('names every flag in the sprite with words, never its code', () => {
        const names = CODES.map((code) => {
            const { getByRole, unmount } = render(<Flag code={code} />);
            const name = getByRole('img').getAttribute('aria-label') ?? '';
            unmount();
            return { code, name };
        });

        expect(names.filter(({ code, name }) => !name || name.toLowerCase() === code.toLowerCase())).toEqual([]);
    });
});

describeBehaviors(spec, {
    'named-image': () => {
        const { getByRole } = render(<Flag code="gb" />);

        expect(getByRole('img', { name: 'United Kingdom' })).toHaveAttribute('data-flag', 'gb');
    },
    'extra-flags': () => {
        const { getByRole, rerender } = render(<Flag code="_European_Union" />);
        expect(getByRole('img', { name: 'European Union' })).toBeInTheDocument();

        rerender(<Flag code="_Olimpic_Movement" />);
        expect(getByRole('img', { name: 'Olympic Movement' })).toBeInTheDocument();
    },
    overrides: () => {
        const { getByRole, queryByRole, rerender } = render(<Flag aria-label="Estados Unidos" code="us" />);
        expect(getByRole('img', { name: 'Estados Unidos' })).toBeInTheDocument();

        rerender(<Flag aria-hidden code="us" />);
        expect(queryByRole('img')).not.toBeInTheDocument();
        expect(flag()).toHaveAttribute('aria-hidden', 'true');
    },
    size: () => {
        const { rerender } = render(<Flag code="us" />);
        expect(flag().style.getPropertyValue('--flag-size')).toBe('');

        rerender(<Flag code="us" size={16} />);
        expect(flag()).toHaveStyle({ '--flag-size': '16' });
    },
    'by-code': () => {
        const ref = createRef<HTMLSpanElement>();
        const { getByRole } = render(<Flag.fr ref={ref} size={24} />);

        expect(getByRole('img', { name: 'France' })).toBe(ref.current);
        expect(ref.current).toHaveAttribute('data-flag', 'fr');
        expect(Flag.fr.displayName).toBe('Flag.fr');
    },
    'axe-clean': async () => {
        await hasNoBasicA11yIssues(<Flag code="us" />)();
        await hasNoBasicA11yIssues(<Flag code="_United_Nations" size={16} />)();
        await hasNoBasicA11yIssues(
            <span>
                <Flag aria-hidden code="ca" /> Canada
            </span>,
        )();
    },
});
