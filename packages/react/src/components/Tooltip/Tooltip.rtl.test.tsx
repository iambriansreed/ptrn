import userEvent from '@testing-library/user-event';
import { Tooltip, TooltipProps } from './Tooltip';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { fireEvent, render, screen, waitFor } from '-/rtl/util';

const base: TooltipProps = {
    label: 'Example label',
    placement: 'top',
    children: (triggerProps) => (
        <button type="button" {...triggerProps}>
            Trigger button
        </button>
    ),
};

const trigger = () => screen.getByRole('button');
const tooltip = () => document.querySelector('[role="tooltip"]') as HTMLElement | null;
// The floating hook shows by clearing display and fading in; it hides by fading out, leaving display alone.
const isShown = () => {
    const style = tooltip()?.style;
    return !!style && style.display !== 'none' && style.opacity !== '0';
};

describe('Tooltip (RTL)', () => {
    it('renders the label', () => {
        render(<Tooltip {...base} />);

        expect(screen.getByText('Example label')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'hidden-by-default': () => {
        render(<Tooltip {...base} />);

        expect(tooltip()).not.toBeNull();
        expect(isShown()).toBe(false);
    },
    'shows-on-hover': async () => {
        const user = userEvent.setup();
        render(<Tooltip {...base} />);

        await user.hover(trigger());
        await waitFor(() => expect(isShown()).toBe(true));

        await user.unhover(trigger());
        await waitFor(() => expect(isShown()).toBe(false));
    },
    'shows-on-focus': async () => {
        const user = userEvent.setup();
        render(<Tooltip {...base} />);

        await user.tab();
        expect(trigger()).toHaveFocus();
        await waitFor(() => expect(isShown()).toBe(true));

        await user.tab();
        await waitFor(() => expect(isShown()).toBe(false));
    },
    'hidden-on-touch': async () => {
        render(<Tooltip {...base} />);
        // A tap, as iOS Safari fires it: a touch press, then the mouse events and focus it emulates.
        const press = (type: string, pointerType = 'touch') => {
            const event = new Event(type, { bubbles: true });
            Object.defineProperty(event, 'pointerType', { value: pointerType });
            trigger().dispatchEvent(event);
        };
        press('pointerdown');
        press('pointerup');
        fireEvent.mouseOver(trigger());
        fireEvent.focus(trigger());

        await new Promise((resolve) => setTimeout(resolve, 400));
        expect(isShown()).toBe(false);

        // A mouse afterwards still gets the tooltip.
        fireEvent.blur(trigger());
        press('pointerdown', 'mouse');
        fireEvent.mouseOver(trigger());
        await waitFor(() => expect(isShown()).toBe(true));
    },
    'labels-trigger': () => {
        render(<Tooltip {...base} />);

        expect(trigger()).toHaveAttribute('aria-labelledby', tooltip()!.id);
        expect(trigger()).toHaveAccessibleName('Example label');
    },
    'no-label': () => {
        render(<Tooltip {...base} label="" />);

        expect(tooltip()).toBeNull();
        expect(trigger()).not.toHaveAttribute('aria-labelledby');
        expect(trigger()).toHaveAccessibleName('Trigger button');
    },
    disabled: () => {
        render(<Tooltip {...base} disabled />);

        expect(tooltip()).toBeNull();
        expect(trigger()).not.toHaveAttribute('aria-labelledby');
    },
    'axe-clean': hasNoBasicA11yIssues(<Tooltip {...base} />),
});
