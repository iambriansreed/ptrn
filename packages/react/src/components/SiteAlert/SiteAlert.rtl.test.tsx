import { SiteAlert, SiteAlertProps } from './SiteAlert';
import { presets } from './SiteAlertExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: Partial<SiteAlertProps>) => (
    <SiteAlert body="Online services are down for maintenance." header="Scheduled maintenance" {...props} />
);
const root = () => document.querySelector<HTMLElement>('[data-ptrn="site-alert"]')!;

describeBehaviors(spec, {
    renders: () => {
        render(<Subject />);

        const region = screen.getByRole('region', { name: 'Site alert' });
        expect(region).toBe(root());
        expect(region).toContainElement(screen.getByText('Scheduled maintenance'));
        expect(region).toContainElement(screen.getByText('Online services are down for maintenance.'));
    },
    variant: () => {
        const { rerender } = render(<Subject />);
        expect(root()).toHaveAttribute('data-variant', 'informational');
        expect(root().querySelector('[data-icon] svg')).toHaveAttribute('data-ptrn-name', 'Info');

        rerender(<Subject variant="emergency" />);
        expect(root()).toHaveAttribute('data-variant', 'emergency');
        expect(root().querySelector('[data-icon] svg')).toHaveAttribute('data-ptrn-name', 'Error');
    },
    label: () => {
        render(<Subject label="Service alert" />);

        expect(screen.getByRole('region', { name: 'Service alert' })).toBe(root());
    },
    children: () => {
        render(
            <Subject>
                <a href="/status">See the status page</a>
            </Subject>,
        );

        expect(screen.getByRole('link', { name: 'See the status page' })).toBeInTheDocument();
        expect(screen.queryByText('Online services are down for maintenance.')).not.toBeInTheDocument();
    },
    'heading-level': () => {
        const { rerender } = render(<Subject />);
        expect(screen.queryByRole('heading')).not.toBeInTheDocument();

        rerender(<Subject headingLevel={2} />);
        expect(screen.getByRole('heading', { level: 2, name: 'Scheduled maintenance' })).toBeInTheDocument();
    },
    slim: () => {
        const { rerender } = render(<Subject />);
        expect(root()).not.toHaveAttribute('data-slim');

        rerender(<Subject slim />);
        expect(root()).toHaveAttribute('data-slim');
    },
    'no-icon': () => {
        const { rerender } = render(<Subject />);
        expect(root().querySelector('[data-icon]')).toHaveAttribute('aria-hidden', 'true');

        rerender(<Subject noIcon />);
        expect(root().querySelector('[data-icon]')).not.toBeInTheDocument();
    },
    role: () => {
        const { rerender } = render(<Subject />);
        expect(root()).not.toHaveAttribute('role');

        rerender(<Subject role="alert" />);
        expect(screen.getByRole('alert')).toBe(root());

        rerender(<Subject role="status" />);
        expect(screen.getByRole('status')).toBe(root());
    },
    'axe-clean': async () => {
        for (const preset of presets) await hasNoBasicA11yIssues(<SiteAlert {...preset.propState} />)();
    },
});
