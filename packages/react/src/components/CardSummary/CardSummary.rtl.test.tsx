import { jest } from '@jest/globals';
import { CardSummary } from './CardSummary';
import { presets } from './CardSummaryExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const summary = () => document.querySelector('[data-ptrn="card-summary"]') as HTMLElement;

describeBehaviors(spec, {
    region: () => {
        render(<CardSummary heading="Key information">Body</CardSummary>);
        expect(screen.getByRole('region', { name: 'Key information' })).toBe(summary());
    },
    'heading-level': () => {
        const { rerender } = render(<CardSummary heading="Key information">Body</CardSummary>);
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Key information');
        rerender(
            <CardSummary heading="Key information" headingLevel={4}>
                Body
            </CardSummary>,
        );
        expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('Key information');
    },
    'renders-children': () => {
        render(
            <CardSummary heading="Next steps">
                <a href="#apply">Apply online</a>
            </CardSummary>,
        );
        expect(summary()).toContainElement(screen.getByRole('link', { name: 'Apply online' }));
    },
    'passes-attributes': () => {
        const innerRef = jest.fn();
        render(
            <CardSummary data-testid="summary" heading="In short" id="summary" innerRef={innerRef}>
                Body
            </CardSummary>,
        );
        expect(summary()).toHaveAttribute('id', 'summary');
        expect(summary()).toHaveAttribute('aria-labelledby', 'summary-heading');
        expect(summary()).toHaveAttribute('data-testid', 'summary');
        expect(innerRef).toHaveBeenCalledWith(summary());
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<CardSummary {...preset.propState} />)();
        }
    },
});
