import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { spec } from '../../react/src/components/Footer/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const href = (label: string) => `#${label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
const LINKS: [string, string[]][] = [
    ['Topics', ['Benefits', 'Health care', 'Housing', 'Education']],
    ['Services', ['Apply online', 'Check your status', 'Find an office']],
    ['Data', ['Open data', 'Reports', 'Research']],
    ['About us', ['Leadership', 'Careers', 'Newsroom', 'Contact us']],
];
const links = LINKS.map(
    ([label, children]) =>
        `<ptrn-footer-link label="${label}" href="${href(label)}">${children
            .map(
                (child) => `<ptrn-footer-link label="${child}" href="${href(`${label} ${child}`)}"></ptrn-footer-link>`,
            )
            .join('')}</ptrn-footer-link>`,
).join('');
const SOCIAL = ['facebook', 'x', 'youtube', 'instagram', 'rss']
    .map((network) => `<ptrn-footer-social network="${network}" href="#${network}"></ptrn-footer-social>`)
    .join('');
const CONTACT = 'contact-heading="Agency Contact Center" phone="(800) 555-0100" email="info@agency.gov"';
const LOGO = '<svg slot="logo" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" /></svg>';
const SIGN_UP = `<form aria-label="Sign up"><label for="email">Your email address</label><input id="email" type="email" /></form>`;

/** Mirrors the presets in `packages/react/src/components/Footer/FooterExample.tsx`. */
const PRESETS = {
    Slim: `<ptrn-footer variant="slim" agency="Federal Agency Name" ${CONTACT}>${links}${LOGO}</ptrn-footer>`,
    Medium: `<ptrn-footer agency="Federal Agency Name" ${CONTACT}>${links}${SOCIAL}${LOGO}</ptrn-footer>`,
    Big: `<ptrn-footer variant="big" agency="Federal Agency Name" ${CONTACT}>${links}${SOCIAL}${LOGO}${SIGN_UP}</ptrn-footer>`,
};

test.describe('ptrn-footer', () => {
    test('sizes the slotted logo as React sizes it', async ({ page }) => {
        await mount(page, PRESETS.Medium);
        const logo = page.locator('ptrn-footer > svg[slot="logo"]');
        expect(await logo.boundingBox()).toMatchObject({ width: 64, height: 64 });
        await mount(page, PRESETS.Slim);
        expect(await logo.boundingBox()).toMatchObject({ width: 48, height: 48 });
    });

    test('reads links added after it renders', async ({ page }) => {
        await mount(page, PRESETS.Medium);
        await page.locator('ptrn-footer').evaluate((footer) => {
            const link = document.createElement('ptrn-footer-link');
            link.setAttribute('label', 'Privacy');
            link.setAttribute('href', '#privacy');
            footer.append(link);
        });
        await expect(
            page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Privacy' }),
        ).toBeVisible();
    });
});

describeBehaviors(spec, {
    renders: async ({ page }) => {
        await mount(page, PRESETS.Medium);
        const nav = page.getByRole('contentinfo').getByRole('navigation', { name: 'Footer' });
        await expect(nav.getByRole('link')).toHaveText(['Topics', 'Services', 'Data', 'About us']);
        await expect(nav.getByRole('link', { name: 'Topics' })).toHaveAttribute('href', '#topics');

        await mount(page, PRESETS.Medium.replace('<ptrn-footer ', '<ptrn-footer label="Site" '));
        await expect(page.getByRole('navigation', { name: 'Site' })).toBeVisible();
    },
    variant: async ({ page }) => {
        await mount(page, PRESETS.Medium);
        await expect(page.locator('ptrn-footer')).toHaveAttribute('variant', 'medium');
        await expect(page.getByRole('heading')).toHaveCount(0);
        await expect(page.getByRole('link', { name: 'Benefits' })).toHaveCount(0);

        await mount(page, PRESETS.Big.replace('<ptrn-footer ', '<ptrn-footer heading-level="3" '));
        await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Topics', 'Services', 'Data', 'About us']);
        await expect(page.getByRole('link', { name: 'Benefits' })).toHaveAttribute('href', '#topics-benefits');
    },
    'return-to-top': async ({ page }) => {
        await mount(page, PRESETS.Medium);
        await expect(page.getByRole('link', { name: 'Return to top' })).toHaveAttribute('href', '#top');

        await mount(page, PRESETS.Medium.replace('<ptrn-footer ', '<ptrn-footer hide-return-to-top '));
        await expect(page.getByRole('link', { name: 'Return to top' })).toHaveCount(0);

        await mount(page, PRESETS.Medium.replace('<ptrn-footer ', '<ptrn-footer return-to-top-label="Back up" '));
        await expect(page.getByRole('link', { name: 'Back up' })).toBeVisible();
    },
    social: async ({ page }) => {
        await mount(
            page,
            `<ptrn-footer>${links}${SOCIAL}<ptrn-footer-social network="github" href="#gh" label="Our code"></ptrn-footer-social></ptrn-footer>`,
        );
        for (const name of ['Facebook', 'X', 'YouTube', 'Instagram', 'RSS', 'Our code']) {
            await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
        }
    },
    contact: async ({ page }) => {
        await mount(page, PRESETS.Medium);
        const address = page.locator('ptrn-footer address');
        await expect(address.getByRole('link', { name: '(800) 555-0100' })).toHaveAttribute('href', 'tel:8005550100');
        await expect(address.getByRole('link', { name: 'info@agency.gov' })).toHaveAttribute(
            'href',
            'mailto:info@agency.gov',
        );
        await expect(page.getByText('Agency Contact Center')).toBeVisible();
    },
    aside: async ({ page }) => {
        await mount(page, PRESETS.Big);
        await expect(page.getByRole('form', { name: 'Sign up' })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Your email address' })).toBeVisible();
        // Without slotted content the aside takes no room.
        await mount(page, PRESETS.Medium);
        await expect(page.locator('ptrn-footer [data-aside]')).toBeHidden();
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-footer').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
