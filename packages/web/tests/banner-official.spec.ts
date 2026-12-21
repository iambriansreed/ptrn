import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/BannerOfficial/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** Mirrors the presets in `packages/react/src/components/BannerOfficial/BannerOfficialExample.tsx`. */
const PRESETS = {
    '.gov, open': '<ptrn-banner-official domain="gov" lang="en" open></ptrn-banner-official>',
    '.mil': '<ptrn-banner-official domain="mil" lang="en" open></ptrn-banner-official>',
    Spanish: '<ptrn-banner-official domain="gov" lang="es" open></ptrn-banner-official>',
};

describeBehaviors(spec, {
    'renders-official-text': async ({ page }) => {
        await mount(page, '<ptrn-banner-official></ptrn-banner-official>');

        const region = page.getByRole('region', { name: 'Official website of the United States government' });
        await expect(region).toContainText('An official website of the United States government');
        await expect(page.getByRole('button', { name: "Here's how you know" })).toBeVisible();
    },
    'toggle-panel': async ({ page }) => {
        await mount(page, '<ptrn-banner-official></ptrn-banner-official>');

        const toggle = page.getByRole('button', { name: "Here's how you know" });
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(page.getByText('Official websites use .gov')).toBeHidden();

        const events = await page.evaluateHandle(() => {
            const seen: boolean[] = [];
            document.addEventListener('ptrn-toggle', (event) => seen.push((event as CustomEvent).detail.open));
            return seen;
        });
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(page.getByText('Official websites use .gov')).toBeVisible();
        await expect(page.locator('ptrn-banner-official')).toHaveAttribute('open', '');

        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(await events.jsonValue()).toEqual([true, false]);

        await mount(page, '<ptrn-banner-official open></ptrn-banner-official>');
        await expect(page.getByText('Official websites use .gov')).toBeVisible();
    },
    domain: async ({ page }) => {
        await mount(page, PRESETS['.mil']);

        await expect(page.getByText('Official websites use .mil')).toBeVisible();
        await expect(page.getByText('Secure .mil websites use HTTPS')).toBeVisible();
        await expect(page.getByText('Official websites use .gov')).toHaveCount(0);
    },
    lang: async ({ page }) => {
        await mount(page, PRESETS.Spanish);

        await expect(page.locator('ptrn-banner-official')).toHaveAttribute('lang', 'es');
        await expect(
            page.getByRole('region', { name: 'Un sitio oficial del Gobierno de Estados Unidos' }),
        ).toBeVisible();
        await expect(page.getByRole('button', { name: 'Así es como usted puede verificarlo' })).toBeVisible();
        await expect(page.getByText('Los sitios web oficiales usan .gov')).toBeVisible();
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-banner-official').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
