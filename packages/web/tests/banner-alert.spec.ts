import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/BannerAlert/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const BODY = 'There was an error processing your request.';
const subject = (attributes = '') =>
    `<ptrn-banner-alert body="${BODY}" header="Error" ${attributes}></ptrn-banner-alert>`;

/** Mirrors the presets in `packages/react/src/components/BannerAlert/BannerAlertExample.tsx`. */
const PRESETS = {
    Emergency: `<ptrn-banner-alert body="Severe weather has closed this office. Do not travel here today." header="Office closed" heading-level="2" variant="emergency"></ptrn-banner-alert>`,
    Slim: `<ptrn-banner-alert body="Applications are due by 5:00 p.m. on Friday." closable slim></ptrn-banner-alert>`,
    'No icon': `<ptrn-banner-alert body="Information: your profile is visible to everyone on the project." closable no-icon></ptrn-banner-alert>`,
    'With call to action': `<ptrn-banner-alert action-label="Choose a plan" body="Choose a plan to keep your projects and settings." closable header="Your trial ends in 3 days"></ptrn-banner-alert>`,
    'Without close button': `<ptrn-banner-alert body="Some features will be unavailable on Jan 24, 2026, from 1:00 to 3:00 in the morning." header="Scheduled maintenance"></ptrn-banner-alert>`,
};

const alert = (page: Page) => page.locator('[data-ptrn="banner-alert"]');

/** Counts the `ptrn-*` events of a name that reach the document. */
async function counter(page: Page, name: string) {
    return page.evaluateHandle((event) => {
        const seen = { count: 0 };
        document.addEventListener(event, () => seen.count++);
        return seen;
    }, name);
}

test.describe('ptrn-banner-alert', () => {
    test('text in the default slot takes the place of body', async ({ page }) => {
        await mount(page, '<ptrn-banner-alert body="Ignored" header="Note">From the slot</ptrn-banner-alert>');
        await expect(page.getByText('From the slot')).toBeVisible();
        await expect(page.getByText('Ignored')).toHaveCount(0);
    });

    test('fills the width of its container, in a flex row too', async ({ page }) => {
        await mount(page, `<div style="display: flex; width: 500px">${subject()}</div>`);
        expect((await alert(page).boundingBox())!.width).toBe(500);
    });

    test('the Close button names itself with its tooltip', async ({ page }) => {
        await mount(page, `<div style="padding-top: 80px">${subject('closable')}</div>`);
        const close = page.getByRole('button', { name: 'Close' });
        await close.hover();
        await expect(page.getByRole('tooltip')).toHaveText('Close');
    });
});

describeBehaviors(spec, {
    'renders-content': async ({ page }) => {
        await mount(page, subject());
        await expect(alert(page)).toHaveAttribute('data-ptrn', 'banner-alert');
        await expect(alert(page).getByText('Error', { exact: true })).toBeVisible();
        await expect(alert(page).getByText(BODY)).toBeVisible();
    },
    variant: async ({ page }) => {
        await mount(page, subject());
        await expect(page.locator('ptrn-banner-alert')).toHaveAttribute('variant', 'informational');
        await expect(alert(page)).toHaveAttribute('data-variant', 'informational');
        const icon = alert(page).locator('[data-icon-bar] svg');
        await expect(icon).toHaveAttribute('data-ptrn-name', 'Info');

        for (const [variant, name] of [
            ['error', 'Error'],
            ['success', 'CheckCircle'],
            ['warning', 'Warning'],
            ['emergency', 'Error'],
        ]) {
            await page.locator('ptrn-banner-alert').evaluate((el, value) => el.setAttribute('variant', value), variant);
            await expect(alert(page)).toHaveAttribute('data-variant', variant);
            await expect(icon).toHaveAttribute('data-ptrn-name', name);
        }
    },
    'close-button': async ({ page }) => {
        await mount(page, subject('closable'));
        const closes = await counter(page, 'ptrn-close');
        await page.getByRole('button', { name: 'Close' }).click();
        expect(await closes.evaluate((seen) => seen.count)).toBe(1);
        await page.keyboard.press('Enter');
        expect(await closes.evaluate((seen) => seen.count)).toBe(2);

        await mount(page, subject());
        await expect(page.getByRole('button')).toHaveCount(0);
    },
    'call-to-action': async ({ page }) => {
        await mount(page, subject('action-label="Retry"'));
        const actions = await counter(page, 'ptrn-action');
        await page.getByRole('button', { name: 'Retry' }).click();
        expect(await actions.evaluate((seen) => seen.count)).toBe(1);

        await mount(page, subject('action-label=""'));
        await expect(page.getByRole('button')).toHaveCount(0);
    },
    elevated: async ({ page }) => {
        await mount(page, subject());
        await expect(alert(page)).not.toHaveAttribute('data-elevated');
        await expect(alert(page)).toHaveCSS('box-shadow', 'none');

        await mount(page, subject('elevated'));
        await expect(page.locator('ptrn-banner-alert')).toHaveAttribute('elevated', '');
        await expect(alert(page)).toHaveAttribute('data-elevated', '');
        await expect(alert(page)).not.toHaveCSS('box-shadow', 'none');
    },
    role: async ({ page }) => {
        await mount(page, subject());
        await expect(page.getByRole('region', { name: 'Error' })).toHaveAttribute('data-ptrn', 'banner-alert');

        await mount(page, '<ptrn-banner-alert body="Body" variant="warning"></ptrn-banner-alert>');
        await expect(page.getByRole('region', { name: 'Warning' })).toHaveCount(1);

        await mount(page, subject('variant="success"'));
        await expect(page.getByRole('status')).toHaveCount(1);

        for (const variant of ['error', 'emergency']) {
            await mount(page, subject(`variant="${variant}"`));
            await expect(page.getByRole('alert')).toHaveCount(1);
            await expect(alert(page)).not.toHaveAttribute('aria-label');
        }

        await mount(page, subject('variant="error" alert-role="status"'));
        await expect(page.getByRole('status')).toHaveCount(1);
        await expect(page.getByRole('alert')).toHaveCount(0);
    },
    slim: async ({ page }) => {
        await mount(page, subject());
        await expect(alert(page)).not.toHaveAttribute('data-slim');

        await mount(page, subject('slim'));
        await expect(alert(page)).toHaveAttribute('data-slim', '');
    },
    'no-icon': async ({ page }) => {
        await mount(page, subject());
        await expect(alert(page).locator('[data-icon-bar]')).toHaveCount(1);

        await mount(page, subject('no-icon'));
        await expect(alert(page).locator('[data-icon-bar]')).toHaveCount(0);
    },
    'heading-level': async ({ page }) => {
        await mount(page, subject());
        await expect(page.getByRole('heading')).toHaveCount(0);

        await mount(page, subject('heading-level="3"'));
        await expect(page.getByRole('heading', { level: 3, name: 'Error' })).toBeVisible();
    },
    'no-header': async ({ page }) => {
        await mount(page, `<ptrn-banner-alert body="${BODY}" closable></ptrn-banner-alert>`);
        await expect(alert(page).locator('[data-header]')).toHaveCount(0);
        const closes = await counter(page, 'ptrn-close');
        await page.getByRole('button', { name: 'Close' }).click();
        expect(await closes.evaluate((seen) => seen.count)).toBe(1);
    },
    'icon-decorative': async ({ page }) => {
        await mount(page, subject('variant="success"'));
        await expect(alert(page).locator('[data-icon-bar]')).toHaveAttribute('aria-hidden', 'true');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-banner-alert').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
