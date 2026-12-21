import { startTransition, useState } from 'react';
import { Link } from './Link';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { fireEvent, render, screen, waitFor } from '-/rtl/util';

const link = () => screen.getByRole('link');

describe('Link (RTL)', () => {
    it('renders', async () => {
        render(<Link href="https://ptrn.iambrian.com" label="Example link" trailingIcon="external" />);

        expect(await screen.findByText('Example link')).toBeInTheDocument();
    });

    // A lazy icon made during render was a new component on every render, so a render inside a transition (React Router
    // 7 wraps every navigation in one) suspended on the new icon, retried, made another one and suspended again. React
    // kept the old screen the whole time, so the page never changed.
    it('updates inside a transition', async () => {
        function Harness() {
            const [label, setLabel] = useState('Before');
            return (
                <>
                    <button onClick={() => startTransition(() => setLabel('After'))} type="button">
                        Change
                    </button>
                    <Link href="https://example.com" label={label} trailingIcon="external" />
                </>
            );
        }
        render(<Harness />);
        await waitFor(() => expect(link().querySelector('[data-link-icon] svg')).toBeInTheDocument());

        fireEvent.click(screen.getByRole('button', { name: 'Change' }));

        expect(await screen.findByText('After')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'renders-link': () => {
        render(<Link href="/pricing" label="Pricing" />);

        expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    },
    external: () => {
        render(<Link href="https://example.com" label="Example" trailingIcon="external" />);

        expect(link()).toHaveAttribute('target', '_blank');
        expect(link()).toHaveAccessibleName('Example (opens in a new tab)');
    },
    target: () => {
        const { rerender } = render(<Link href="/a" label="A" />);
        expect(link()).toHaveAttribute('target', '_self');

        rerender(<Link href="/a" label="A" target="_parent" />);
        expect(link()).toHaveAttribute('target', '_parent');
    },
    'trailing-icon': async () => {
        render(<Link href="/next" label="Next" trailingIcon="chevron" />);

        expect(link()).toHaveAttribute('data-trailing-icon', 'chevron');
        const icon = link().querySelector('[data-link-icon]');
        expect(icon).toHaveAttribute('aria-hidden', 'true');
        await waitFor(() => expect(icon?.querySelector('svg')).not.toBeNull());
    },
    variants: () => {
        render(<Link href="/a" label="A" size="small" variant="subtle" />);

        expect(link()).toHaveAttribute('data-size', 'small');
        expect(link()).toHaveAttribute('data-subtle');
    },
    'axe-clean': hasNoBasicA11yIssues(<Link href="https://example.com" label="Example" trailingIcon="external" />),
});
