import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/Identifier/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const SEAL =
    '<svg slot="logo" aria-hidden="true" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="20" fill="#162e51" /></svg>';

const LINKS = [
    'About Federal Agency Name',
    'Accessibility support',
    'FOIA requests',
    'No FEAR Act data',
    'Office of the Inspector General',
    'Performance reports',
    'Privacy policy',
]
    .map((label, index) => `<ptrn-identifier-link label="${label}" href="#link-${index}"></ptrn-identifier-link>`)
    .join('');

const agency = (name: string, href = '#agency') =>
    `<ptrn-identifier-agency name="${name}"${href ? ` href="${href}"` : ''}></ptrn-identifier-agency>`;

/** Mirrors the presets in `packages/react/src/components/Identifier/IdentifierExample.tsx`. */
const PRESETS = {
    'One agency': `<ptrn-identifier domain="domain.gov" usa-gov-target="_blank">${SEAL}${agency('Federal Agency Name')}${LINKS}</ptrn-identifier>`,
    'Two agencies': `<ptrn-identifier domain="domain.gov" usa-gov-target="_blank">${SEAL}${SEAL}${agency('Federal Agency Name')}${agency('Other Federal Agency', '#other')}${LINKS}</ptrn-identifier>`,
    'No logo, taxpayer disclaimer': `<ptrn-identifier domain="domain.gov" usa-gov-target="_blank" taxpayer-disclaimer>${agency('Federal Agency Name')}${LINKS}</ptrn-identifier>`,
    Spanish: `<ptrn-identifier domain="domain.gov" usa-gov-target="_blank" lang="es">${SEAL}${agency('Nombre de la Agencia Federal')}${LINKS}</ptrn-identifier>`,
};

describeBehaviors(spec, {
    renders: async ({ page }) => {
        await mount(page, PRESETS['One agency']);

        const masthead = page.getByRole('region', { name: 'Agency identifier' });
        await expect(masthead).toContainText('domain.gov');
        await expect(masthead).toContainText('An official website of the Federal Agency Name');
        const nav = page.getByRole('navigation', { name: 'Important links' });
        await expect(nav.getByRole('listitem')).toHaveCount(7);
        await expect(nav.getByRole('link', { name: 'FOIA requests' })).toHaveAttribute('href', '#link-2');
        // The logo is decorative and the item elements render nothing of their own.
        await expect(page.locator('svg[slot="logo"]')).toHaveAttribute('aria-hidden', 'true');
        await expect(page.locator('ptrn-identifier-agency')).toBeHidden();
    },
    agencies: async ({ page }) => {
        await mount(page, PRESETS['Two agencies']);
        const masthead = page.getByRole('region', { name: 'Agency identifier' });
        await expect(masthead).toContainText(
            'An official website of the Federal Agency Name and the Other Federal Agency',
        );
        await expect(masthead.getByRole('link', { name: 'Other Federal Agency' })).toHaveAttribute('href', '#other');

        await mount(
            page,
            `<ptrn-identifier domain="domain.gov">${agency('Federal Agency Name', '')}</ptrn-identifier>`,
        );
        await expect(page.getByRole('region', { name: 'Agency identifier' }).getByRole('link')).toHaveCount(0);
    },
    usagov: async ({ page }) => {
        await mount(page, PRESETS['One agency']);
        const region = page.getByRole('region', { name: 'U.S. government information and services' });
        const link = region.getByRole('link', { name: 'Visit USA.gov' });
        await expect(link).toHaveAttribute('href', 'https://www.usa.gov/');
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

        await mount(
            page,
            `<ptrn-identifier domain="domain.gov" hide-usa-gov>${agency('Federal Agency Name')}</ptrn-identifier>`,
        );
        await expect(page.getByRole('region', { name: 'U.S. government information and services' })).toHaveCount(0);
    },
    disclaimer: async ({ page }) => {
        await mount(page, PRESETS['One agency']);
        await expect(page.getByText('Produced and published at taxpayer expense.')).toHaveCount(0);

        await mount(page, PRESETS['No logo, taxpayer disclaimer']);
        await expect(page.getByRole('region', { name: 'Agency identifier' })).toContainText(
            'Federal Agency Name. Produced and published at taxpayer expense.',
        );
    },
    lang: async ({ page }) => {
        await mount(page, PRESETS.Spanish);
        await expect(page.getByRole('region', { name: 'Identificador de la agencia' })).toContainText(
            'Un sitio web oficial de Nombre de la Agencia Federal',
        );
        await expect(page.getByRole('navigation', { name: 'Enlaces importantes' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Visite USAGov en Español' })).toHaveAttribute(
            'href',
            'https://www.usa.gov/es/',
        );
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-identifier').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
