import { cleanup } from '@testing-library/react';
import { Footer, FooterProps } from './Footer';
import { presets } from './FooterExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const links: FooterProps['links'] = [
    { label: 'Topics', href: '#topics', links: [{ label: 'Housing', href: '#housing' }] },
    { label: 'About', href: '#about' },
];

const Subject = (props: Partial<FooterProps>) => <Footer links={links} {...props} />;

describeBehaviors(spec, {
    renders: () => {
        render(<Subject />);

        const footer = screen.getByRole('contentinfo');
        expect(footer).toHaveAttribute('data-ptrn', 'footer');
        const nav = screen.getByRole('navigation', { name: 'Footer' });
        expect(footer).toContainElement(nav);
        expect(nav).toContainElement(screen.getByRole('link', { name: 'Topics' }));
        expect(nav).toContainElement(screen.getByRole('link', { name: 'About' }));
    },
    variant: () => {
        const { rerender } = render(<Subject />);
        expect(screen.getByRole('contentinfo')).toHaveAttribute('data-variant', 'medium');
        expect(screen.queryByRole('heading')).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Housing' })).not.toBeInTheDocument();

        rerender(<Subject headingLevel={3} variant="big" />);
        expect(screen.getByRole('contentinfo')).toHaveAttribute('data-variant', 'big');
        expect(screen.getByRole('heading', { level: 3, name: 'Topics' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Housing' })).toBeInTheDocument();
    },
    'return-to-top': () => {
        const { rerender } = render(<Subject />);
        expect(screen.getByRole('link', { name: 'Return to top' })).toHaveAttribute('href', '#top');

        rerender(<Subject returnToTop={false} />);
        expect(screen.queryByRole('link', { name: 'Return to top' })).not.toBeInTheDocument();
    },
    social: () => {
        render(
            <Subject
                social={[
                    { network: 'facebook', href: '#fb' },
                    { network: 'x', href: '#x', label: 'Agency on X' },
                ]}
            />,
        );

        expect(screen.getByRole('link', { name: 'Facebook' })).toHaveAttribute('href', '#fb');
        expect(screen.getByRole('link', { name: 'Agency on X' })).toHaveAttribute('href', '#x');
    },
    contact: () => {
        render(<Subject contactHeading="Contact Center" email="info@agency.gov" phone="(800) 555-0100" />);

        expect(screen.getByText('Contact Center')).toBeInTheDocument();
        const phone = screen.getByRole('link', { name: '(800) 555-0100' });
        expect(phone).toHaveAttribute('href', 'tel:8005550100');
        expect(phone.closest('address')).toContainElement(screen.getByRole('link', { name: 'info@agency.gov' }));
        expect(screen.getByRole('link', { name: 'info@agency.gov' })).toHaveAttribute('href', 'mailto:info@agency.gov');
    },
    aside: () => {
        render(
            <Subject variant="big">
                <p>Sign up</p>
            </Subject>,
        );

        expect(screen.getByRole('contentinfo')).toContainElement(screen.getByText('Sign up'));
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<Footer {...preset.propState} />)();
            cleanup();
        }
    },
});
