import { IdentifierLink, IdentifierProps } from '.';
import { ExampleSeal } from '-/components/ExamplePlaceholder';
import { ComponentExample, Preset } from '-/utils/demo';

const links = (about: string, labels: string[]): IdentifierLink[] =>
    [about, ...labels].map((label) => ({ label, href: `#${label.toLowerCase().replace(/[^a-z]+/g, '-')}` }));

const REQUIRED = [
    'Accessibility support',
    'FOIA requests',
    'No FEAR Act data',
    'Office of the Inspector General',
    'Performance reports',
    'Privacy policy',
];

const REQUIRED_ES = [
    'Accesibilidad',
    'Solicitudes FOIA',
    'Datos de la ley No FEAR',
    'Oficina del Inspector General',
    'Informes de desempeño',
    'Política de privacidad',
];

const agency = { name: 'Federal Agency Name', href: '#agency', logo: <ExampleSeal /> };

export const presets: Preset<IdentifierProps>[] = [
    {
        label: 'One agency',
        propState: {
            domain: 'domain.gov',
            usaGovTarget: '_blank',
            agencies: [agency],
            links: links('About Federal Agency Name', REQUIRED),
        },
    },
    {
        label: 'Two agencies',
        propState: {
            domain: 'domain.gov',
            usaGovTarget: '_blank',
            agencies: [
                agency,
                {
                    name: 'Other Federal Agency',
                    href: '#other-agency',
                    logo: <ExampleSeal color="var(--theme-color-secondary-dark)" />,
                },
            ],
            links: links('About Federal Agency Name', REQUIRED),
        },
    },
    {
        label: 'No logo, taxpayer disclaimer',
        propState: {
            domain: 'domain.gov',
            usaGovTarget: '_blank',
            agencies: [{ name: 'Federal Agency Name', href: '#agency' }],
            links: links('About Federal Agency Name', REQUIRED),
            taxpayerDisclaimer: true,
        },
    },
    {
        label: 'Spanish',
        propState: {
            domain: 'domain.gov',
            usaGovTarget: '_blank',
            lang: 'es',
            agencies: [{ ...agency, name: 'Nombre de la Agencia Federal' }],
            links: links('Acerca de la Agencia Federal', REQUIRED_ES),
        },
    },
];

export const IdentifierExample: ComponentExample<IdentifierProps> = {
    containerStyle: { width: '100%', padding: 0, alignItems: 'stretch' },
    defaultState: presets[0].propState,
    presets,
    variants: false,
};
