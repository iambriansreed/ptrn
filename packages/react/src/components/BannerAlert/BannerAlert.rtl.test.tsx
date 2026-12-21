import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { BannerAlert, BannerAlertProps } from './BannerAlert';
import { BannerAlertExample } from './BannerAlertExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const presets = BannerAlertExample({ action: () => {} } as never).presets || [];

const Subject = (props: Partial<BannerAlertProps>) => (
    <BannerAlert body="There was an error processing your request." header="Error" {...props} />
);
const alert = () => document.querySelector<HTMLElement>('[data-ptrn="banner-alert"]')!;

describe('BannerAlert', () => {
    it('renders its child content ', () => {
        render(<Subject callToAction={{ label: 'Click me', onClick: () => {} }} onClose={() => {}} variant="error" />);

        expect(screen.getByText('Click me')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'renders-content': () => {
        render(<Subject />);

        expect(alert()).toHaveAttribute('data-ptrn', 'banner-alert');
        expect(alert()).toContainElement(screen.getByText('Error'));
        expect(alert()).toContainElement(screen.getByText('There was an error processing your request.'));
    },
    variant: () => {
        const { rerender } = render(<Subject />);
        expect(alert()).toHaveAttribute('data-variant', 'informational');
        expect(alert().querySelector('[data-icon-bar] svg')).toHaveAttribute('data-ptrn-name', 'Info');

        const icons = { error: 'Error', success: 'CheckCircle', warning: 'Warning', emergency: 'Error' } as const;
        for (const [variant, icon] of Object.entries(icons)) {
            rerender(<Subject variant={variant as keyof typeof icons} />);
            expect(alert()).toHaveAttribute('data-variant', variant);
            expect(alert().querySelector('[data-icon-bar] svg')).toHaveAttribute('data-ptrn-name', icon);
        }
    },
    'close-button': async () => {
        const user = userEvent.setup();
        const onClose = jest.fn();
        const { rerender } = render(<Subject onClose={onClose} />);

        await user.click(screen.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalledTimes(1);

        rerender(<Subject />);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    },
    'call-to-action': async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();
        const { rerender } = render(<Subject callToAction={{ label: 'Retry', onClick }} />);

        await user.click(screen.getByRole('button', { name: 'Retry' }));
        expect(onClick).toHaveBeenCalledTimes(1);

        rerender(<Subject callToAction={{ label: '', onClick }} />);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    },
    elevated: () => {
        const { rerender } = render(<Subject />);
        expect(alert()).not.toHaveAttribute('data-elevated');

        rerender(<Subject elevated />);
        expect(alert()).toHaveAttribute('data-elevated');
    },
    role: () => {
        const { rerender } = render(<Subject />);
        expect(screen.getByRole('region', { name: 'Error' })).toBe(alert());

        rerender(<Subject header={undefined} variant="warning" />);
        expect(screen.getByRole('region', { name: 'Warning' })).toBe(alert());

        rerender(<Subject variant="success" />);
        expect(screen.getByRole('status')).toBe(alert());

        for (const variant of ['error', 'emergency'] as const) {
            rerender(<Subject variant={variant} />);
            expect(screen.getByRole('alert')).toBe(alert());
            expect(alert()).not.toHaveAttribute('aria-label');
        }

        rerender(<Subject role="status" variant="error" />);
        expect(screen.getByRole('status')).toBe(alert());
    },
    slim: () => {
        const { rerender } = render(<Subject />);
        expect(alert()).not.toHaveAttribute('data-slim');

        rerender(<Subject slim />);
        expect(alert()).toHaveAttribute('data-slim');
    },
    'no-icon': () => {
        const { rerender } = render(<Subject />);
        expect(alert().querySelector('[data-icon-bar]')).toBeInTheDocument();

        rerender(<Subject noIcon />);
        expect(alert().querySelector('[data-icon-bar]')).not.toBeInTheDocument();
        expect(alert()).toHaveAttribute('data-no-icon');
    },
    'heading-level': () => {
        const { rerender } = render(<Subject />);
        expect(screen.queryByRole('heading')).not.toBeInTheDocument();

        rerender(<Subject headingLevel={3} />);
        expect(screen.getByRole('heading', { level: 3, name: 'Error' })).toBeInTheDocument();
    },
    'no-header': async () => {
        const user = userEvent.setup();
        const onClose = jest.fn();
        render(<Subject header={undefined} onClose={onClose} />);

        expect(alert().querySelector('[data-header]')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    },
    'icon-decorative': () => {
        render(<Subject variant="success" />);

        expect(alert().querySelector('[data-icon-bar]')).toHaveAttribute('aria-hidden', 'true');
    },
    'axe-clean': async () => {
        for (const preset of presets)
            await hasNoBasicA11yIssues(<Subject onClose={() => {}} {...preset.propState} />)();
    },
});
