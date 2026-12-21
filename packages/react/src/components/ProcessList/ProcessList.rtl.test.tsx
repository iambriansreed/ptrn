import { ProcessList } from './ProcessList';
import { presets } from './ProcessListExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const ITEMS = [
    { heading: 'Start a process', content: <p>Check that you qualify.</p> },
    { heading: 'Proceed to the second step' },
    { heading: 'Complete the step-by-step process', content: <p>Send it in.</p> },
];
const list = () => document.querySelector('[data-ptrn="process-list"]') as HTMLElement;

describeBehaviors(spec, {
    list: () => {
        render(<ProcessList items={ITEMS} />);

        expect(list().tagName).toBe('OL');
        const items = screen.getAllByRole('listitem');
        expect(items).toHaveLength(3);
        expect(items[1]).toHaveTextContent('Proceed to the second step');
    },
    headings: () => {
        const { rerender } = render(<ProcessList items={ITEMS} />);
        expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);

        rerender(<ProcessList headingLevel={2} items={ITEMS} />);
        expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3);

        rerender(<ProcessList headingLevel="p" items={ITEMS} />);
        expect(screen.queryAllByRole('heading')).toHaveLength(0);
        expect(screen.getByText('Start a process').tagName).toBe('P');
    },
    content: () => {
        render(<ProcessList items={ITEMS} />);

        const items = screen.getAllByRole('listitem');
        expect(items[0]).toHaveTextContent('Start a processCheck that you qualify.');
        expect(items[1].querySelector('[data-process-list-content]')).toBeNull();
    },
    sizes: () => {
        const { rerender } = render(<ProcessList items={ITEMS} />);
        expect(list()).toHaveAttribute('data-size', 'default');

        rerender(<ProcessList items={ITEMS} size="large" />);
        expect(list()).toHaveAttribute('data-size', 'large');
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<ProcessList {...preset.propState} />)();
        }
    },
});
