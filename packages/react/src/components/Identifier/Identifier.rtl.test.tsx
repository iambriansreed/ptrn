import { cleanup } from '@testing-library/react';
import { Identifier, IdentifierProps } from './Identifier';
import { presets } from './IdentifierExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: Partial<IdentifierProps>) => (
    <Identifier
        agencies={[{ name: 'Agency', href: '#agency' }]}
        domain="agency.gov"
        links={[
            { label: 'About Agency', href: '#about' },
            { label: 'Privacy policy', href: '#privacy' },
        ]}
        {...props}
    />
);

describeBehaviors(spec, {
    renders: () => {
        const { container } = render(<Subject />);

        expect(container.firstChild).toHaveAttribute('data-ptrn', 'identifier');
        const masthead = screen.getByRole('region', { name: 'Agency identifier' });
        expect(masthead).toHaveTextContent('agency.gov');
        expect(masthead).toHaveTextContent('An official website of the Agency');
        const nav = screen.getByRole('navigation', { name: 'Important links' });
        expect(nav).toContainElement(screen.getByRole('link', { name: 'Privacy policy' }));
    },
    agencies: () => {
        render(<Subject agencies={[{ name: 'Agency', href: '#agency' }, { name: 'Other Agency' }]} />);

        expect(screen.getByRole('region', { name: 'Agency identifier' })).toHaveTextContent(
            'An official website of the Agency and the Other Agency',
        );
        expect(screen.getByRole('link', { name: 'Agency' })).toHaveAttribute('href', '#agency');
        expect(screen.queryByRole('link', { name: 'Other Agency' })).not.toBeInTheDocument();
    },
    usagov: () => {
        const { rerender } = render(<Subject />);
        const region = screen.getByRole('region', { name: 'U.S. government information and services' });
        expect(region).toContainElement(screen.getByRole('link', { name: 'Visit USA.gov' }));

        expect(screen.getByRole('link', { name: 'Visit USA.gov' })).not.toHaveAttribute('target');

        rerender(<Subject usaGovTarget="_blank" />);
        expect(screen.getByRole('link', { name: 'Visit USA.gov' })).toHaveAttribute('target', '_blank');
        expect(screen.getByRole('link', { name: 'Visit USA.gov' })).toHaveAttribute('rel', 'noopener noreferrer');

        rerender(<Subject usaGov={false} />);
        expect(screen.queryByRole('link', { name: 'Visit USA.gov' })).not.toBeInTheDocument();
    },
    disclaimer: () => {
        const { rerender } = render(<Subject />);
        expect(screen.queryByText('Produced and published at taxpayer expense.')).not.toBeInTheDocument();

        rerender(<Subject taxpayerDisclaimer />);
        expect(screen.getByText('Produced and published at taxpayer expense.')).toBeInTheDocument();
    },
    lang: () => {
        const { container } = render(<Subject lang="es" />);

        expect(container.firstChild).toHaveAttribute('lang', 'es');
        expect(screen.getByRole('region', { name: 'Identificador de la agencia' })).toHaveTextContent(
            'Un sitio web oficial de Agency',
        );
        expect(screen.getByRole('navigation', { name: 'Enlaces importantes' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Visite USAGov en Español' })).toHaveAttribute(
            'href',
            'https://www.usa.gov/es/',
        );
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<Identifier {...preset.propState} />)();
            cleanup();
        }
    },
});
