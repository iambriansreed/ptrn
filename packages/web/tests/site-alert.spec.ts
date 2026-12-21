import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/SiteAlert/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const BODY = 'Online services are down for maintenance.';
const subject = (attributes = '') =>
    `<ptrn-site-alert body="${BODY}" header="Scheduled maintenance" ${attributes}></ptrn-site-alert>`;

/** Mirrors the presets in `packages/react/src/components/SiteAlert/SiteAlertExample.tsx`. */
const PRESETS = {
    Informational: subject('heading-level="2"'),
    Emergency: `<ptrn-site-alert body="All field offices are closed today because of severe weather. Do not travel to an office." header="Office closures" heading-level="2" variant="emergency"></ptrn-site-alert>`,
    Slim: `<ptrn-site-alert body="Applications for the spring term close on March 1." slim></ptrn-site-alert>`,
    'Slim emergency': `<ptrn-site-alert body="Emergency: phone lines are down. Use the online form to reach us." slim variant="emergency"></ptrn-site-alert>`,
    'No icon': `<ptrn-site-alert body="Information: new filing rules start January 1." no-icon></ptrn-site-alert>`,
    'With a list': `<ptrn-site-alert header="Service changes" heading-level="2"><ul><li>Online payments are back after this morning’s outage.</li><li>Phone hours are 8:00 a.m. to 6:00 p.m. ET this week.</li></ul></ptrn-site-alert>`,
};

const root = (page: Page) => page.locator('[data-ptrn="site-alert"]');

test.describe('ptrn-site-alert', () => {
    test('fills the width of its container', async ({ page }) => {
        await mount(page, `<div style="display: flex; width: 900px">${subject()}</div>`);
        expect((await root(page).boundingBox())!.width).toBe(900);
    });
});

describeBehaviors(spec, {
    renders: async ({ page }) => {
        await mount(page, subject());
        const region = page.getByRole('region', { name: 'Site alert' });
        await expect(region).toHaveAttribute('data-ptrn', 'site-alert');
        await expect(region.getByText('Scheduled maintenance')).toBeVisible();
        await expect(region.getByText(BODY)).toBeVisible();
    },
    variant: async ({ page }) => {
        await mount(page, subject());
        await expect(root(page)).toHaveAttribute('data-variant', 'informational');
        await expect(root(page).locator('[data-icon] svg')).toHaveAttribute('data-ptrn-name', 'Info');

        await mount(page, subject('variant="emergency"'));
        await expect(root(page)).toHaveAttribute('data-variant', 'emergency');
        await expect(root(page).locator('[data-icon] svg')).toHaveAttribute('data-ptrn-name', 'Error');
    },
    label: async ({ page }) => {
        await mount(page, subject('label="Service alert"'));
        await expect(page.getByRole('region', { name: 'Service alert' })).toHaveCount(1);
    },
    children: async ({ page }) => {
        await mount(
            page,
            `<ptrn-site-alert body="${BODY}"><a href="/status">See the status page</a></ptrn-site-alert>`,
        );
        await expect(page.getByRole('link', { name: 'See the status page' })).toBeVisible();
        await expect(page.getByText(BODY)).toHaveCount(0);
    },
    'heading-level': async ({ page }) => {
        await mount(page, subject());
        await expect(page.getByRole('heading')).toHaveCount(0);

        await mount(page, subject('heading-level="2"'));
        await expect(page.getByRole('heading', { level: 2, name: 'Scheduled maintenance' })).toBeVisible();
    },
    slim: async ({ page }) => {
        await mount(page, subject());
        await expect(root(page)).not.toHaveAttribute('data-slim');

        await mount(page, subject('slim'));
        await expect(root(page)).toHaveAttribute('data-slim', '');
    },
    'no-icon': async ({ page }) => {
        await mount(page, subject());
        await expect(root(page).locator('[data-icon]')).toHaveAttribute('aria-hidden', 'true');

        await mount(page, subject('no-icon'));
        await expect(root(page).locator('[data-icon]')).toHaveCount(0);
    },
    role: async ({ page }) => {
        await mount(page, subject());
        await expect(root(page)).not.toHaveAttribute('role');

        await mount(page, subject('alert-role="alert"'));
        await expect(page.getByRole('alert')).toHaveCount(1);

        await mount(page, subject('alert-role="status"'));
        await expect(page.getByRole('status')).toHaveCount(1);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-site-alert').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
