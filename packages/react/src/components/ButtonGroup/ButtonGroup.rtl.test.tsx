import { jest } from '@jest/globals';
import { ButtonGroup } from './ButtonGroup';
import { presets } from './ButtonGroupExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const buttons = [{ label: 'Back', variant: 'secondary' as const }, { label: 'Continue' }];

describeBehaviors(spec, {
    list: () => {
        render(<ButtonGroup buttons={buttons} />);

        const items = screen.getAllByRole('listitem');
        expect(screen.getByRole('list')).toBeInTheDocument();
        expect(items).toHaveLength(2);
        expect(items[0]).toHaveTextContent('Back');
        expect(items[1]).toHaveTextContent('Continue');
    },
    'primary-default': () => {
        render(<ButtonGroup buttons={buttons} />);

        const continueButton = screen.getByRole('button', { name: 'Continue' });
        expect(continueButton).toHaveAttribute('data-variant', 'primary');
        expect(continueButton).toHaveAttribute('data-size', 'medium');
        expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute('data-variant', 'secondary');
    },
    variants: () => {
        const { rerender } = render(<ButtonGroup buttons={buttons} />);
        expect(screen.getByRole('list')).toHaveAttribute('data-variant', 'default');

        rerender(<ButtonGroup buttons={buttons} variant="segmented" />);
        expect(screen.getByRole('list')).toHaveAttribute('data-variant', 'segmented');
    },
    fill: () => {
        render(<ButtonGroup buttons={buttons} width="fill" />);

        for (const button of screen.getAllByRole('button')) expect(button).toHaveAttribute('data-width', 'fill');
    },
    docked: () => {
        const { rerender } = render(<ButtonGroup buttons={buttons} />);
        expect(screen.getByRole('list')).not.toHaveAttribute('data-docked');

        rerender(<ButtonGroup buttons={buttons} docked />);
        expect(screen.getByRole('list')).toHaveAttribute('data-docked');
    },
    clicks: () => {
        const back = jest.fn();
        const next = jest.fn();
        render(
            <ButtonGroup
                buttons={[
                    { label: 'Back', onClick: back },
                    { label: 'Continue', onClick: next },
                ]}
            />,
        );

        screen.getByRole('button', { name: 'Continue' }).click();
        expect(next).toHaveBeenCalledTimes(1);
        expect(back).not.toHaveBeenCalled();
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<ButtonGroup {...preset.propState} />)();
        }
    },
});
