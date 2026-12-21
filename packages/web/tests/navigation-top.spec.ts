import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/NavigationTop/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const link = (section: string, label: string, extra = '') =>
    `<ptrn-navigation-top-link label="${label}" href="#${section}-${label.toLowerCase().replace(/[^a-z]+/g, '-')}"${extra}></ptrn-navigation-top-link>`;

const ITEMS = [
    `<ptrn-navigation-top-item label="Services">${['Apply for benefits', 'Check your status', 'Find an office']
        .map((label) => link('services', label))
        .join('')}</ptrn-navigation-top-item>`,
    `<ptrn-navigation-top-item label="Resources">${link('resources', 'Forms', ' current')}${link(
        'resources',
        'Data and research',
    )}</ptrn-navigation-top-item>`,
    '<ptrn-navigation-top-item label="News" href="#news"></ptrn-navigation-top-item>',
    '<ptrn-navigation-top-item label="About us" href="#about"></ptrn-navigation-top-item>',
].join('');
const MEGA_ITEMS = ['Benefits', 'Health', 'Locations']
    .map(
        (section) =>
            `<ptrn-navigation-top-item label="${section}">${['One', 'Two', 'Three', 'Four', 'Five', 'Six']
                .map((label) => link(section.toLowerCase(), `${section} ${label}`))
                .join('')}</ptrn-navigation-top-item>`,
    )
    .join('');
const SECONDARY =
    '<ptrn-navigation-top-link label="Contact us" href="#contact"></ptrn-navigation-top-link><ptrn-navigation-top-link label="Sign in" href="#sign-in"></ptrn-navigation-top-link>';
const LOGO = '<svg slot="logo" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" /></svg>';

/** Mirrors the presets in `packages/react/src/components/NavigationTop/NavigationTopExample.tsx`. */
const PRESETS = {
    Basic: `<ptrn-navigation-top site-title="Federal Agency Name">${ITEMS}${LOGO}</ptrn-navigation-top>`,
    'Basic with megamenu': `<ptrn-navigation-top site-title="Federal Agency Name" megamenu>${MEGA_ITEMS}${LOGO}</ptrn-navigation-top>`,
    Extended: `<ptrn-navigation-top site-title="Federal Agency Name" variant="extended" search>${ITEMS}${SECONDARY}${LOGO}</ptrn-navigation-top>`,
    'Extended with megamenu': `<ptrn-navigation-top site-title="Federal Agency Name" variant="extended" megamenu search>${MEGA_ITEMS}${SECONDARY}${LOGO}</ptrn-navigation-top>`,
};

const wide = (page: Page) => page.setViewportSize({ width: 1200, height: 800 });
const narrow = (page: Page) => page.setViewportSize({ width: 600, height: 800 });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test.describe('ptrn-navigation-top', () => {
    test('folds the navigation behind the menu button when narrow', async ({ page }) => {
        await narrow(page);
        await mount(page, PRESETS.Extended);
        await expect(page.getByRole('navigation', { name: 'Primary' })).toBeHidden();
        await button(page, 'Menu').click();
        await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();

        await wide(page);
        await expect(button(page, 'Menu')).toBeHidden();
    });

    test('opens a megamenu as a panel across the header', async ({ page }) => {
        await wide(page);
        await mount(page, PRESETS['Basic with megamenu']);
        await button(page, 'Health').click();
        const panel = page.locator('ptrn-navigation-top [data-submenu]:not([hidden])');
        const header = await page.locator('ptrn-navigation-top').boundingBox();
        expect((await panel.boundingBox())!.width).toBe(header!.width);
    });

    test('sizes the slotted logo as React sizes it', async ({ page }) => {
        await mount(page, PRESETS.Basic);
        expect(await page.locator('ptrn-navigation-top > svg').boundingBox()).toMatchObject({ width: 40, height: 40 });
    });
});

describeBehaviors(spec, {
    renders: async ({ page }) => {
        await wide(page);
        await mount(page, PRESETS.Basic.replace('<ptrn-navigation-top ', '<ptrn-navigation-top href="/home" '));
        const banner = page.getByRole('banner');
        await expect(banner.getByRole('link', { name: 'Federal Agency Name' })).toHaveAttribute('href', '/home');
        const nav = banner.getByRole('navigation', { name: 'Primary' });
        await expect(nav.getByRole('button', { name: 'Services' })).toBeVisible();
        await expect(nav.getByRole('link', { name: 'News' })).toHaveAttribute('href', '#news');
    },
    dropdown: async ({ page }) => {
        await wide(page);
        await mount(page, PRESETS.Basic);
        const services = button(page, 'Services');
        await expect(services).toHaveAttribute('aria-expanded', 'false');
        await expect(page.getByRole('link', { name: 'Apply for benefits' })).toBeHidden();
        await services.click();
        await expect(services).toHaveAttribute('aria-expanded', 'true');
        await expect(page.getByRole('link', { name: 'Apply for benefits' })).toBeVisible();

        await button(page, 'Resources').click();
        await expect(services).toHaveAttribute('aria-expanded', 'false');
        await expect(button(page, 'Resources')).toHaveAttribute('aria-expanded', 'true');
        await button(page, 'Resources').click();
        await expect(button(page, 'Resources')).toHaveAttribute('aria-expanded', 'false');
    },
    escape: async ({ page }) => {
        await wide(page);
        await mount(page, PRESETS.Basic);
        await button(page, 'Services').click();
        await page.getByRole('link', { name: 'Check your status' }).focus();
        await page.keyboard.press('Escape');
        await expect(button(page, 'Services')).toHaveAttribute('aria-expanded', 'false');
        await expect(button(page, 'Services')).toBeFocused();

        // With no dropdown open, Escape closes the narrow menu and focuses its button.
        await narrow(page);
        await button(page, 'Menu').click();
        await page.getByRole('link', { name: 'News' }).focus();
        await page.keyboard.press('Escape');
        await expect(button(page, 'Menu')).toHaveAttribute('aria-expanded', 'false');
        await expect(button(page, 'Menu')).toBeFocused();
    },
    'outside-click': async ({ page }) => {
        await wide(page);
        await mount(page, `${PRESETS.Basic}<p style="height: 400px">Page</p>`);
        await button(page, 'Services').click();
        await page.getByText('Page').click();
        await expect(button(page, 'Services')).toHaveAttribute('aria-expanded', 'false');
    },
    current: async ({ page }) => {
        await wide(page);
        await mount(page, PRESETS.Basic.replace('label="News"', 'label="News" current'));
        await expect(page.getByRole('link', { name: 'News' })).toHaveAttribute('aria-current', 'page');
        await button(page, 'Resources').click();
        await expect(page.getByRole('link', { name: 'Forms' })).toHaveAttribute('aria-current', 'page');
        await expect(page.getByRole('link', { name: 'Data and research' })).not.toHaveAttribute('aria-current');
    },
    'menu-button': async ({ page }) => {
        await narrow(page);
        await mount(page, PRESETS.Basic);
        const menu = button(page, 'Menu');
        await expect(menu).toHaveAttribute('aria-expanded', 'false');
        await menu.click();
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
        await expect(page.locator('ptrn-navigation-top header')).toHaveAttribute('data-menu-open', '');
        await menu.click();
        await expect(menu).toHaveAttribute('aria-expanded', 'false');
    },
    crowded: async ({ page }) => {
        const crowdedBar = `<ptrn-navigation-top site-title="Federal Agency Name" search>${ITEMS}${SECONDARY}${LOGO}</ptrn-navigation-top>`;
        const tops = () =>
            page
                .locator('ptrn-navigation-top [data-primary] > li')
                .evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
        const header = page.locator('ptrn-navigation-top header');

        await page.setViewportSize({ width: 1024, height: 800 });
        await mount(page, crowdedBar);
        await expect(header).toHaveAttribute('data-crowded', '');
        expect(new Set(await tops()).size).toBe(1);

        await page.setViewportSize({ width: 1600, height: 800 });
        await expect(header).not.toHaveAttribute('data-crowded');
        expect(new Set(await tops()).size).toBe(1);
    },
    search: async ({ page }) => {
        await wide(page);
        await mount(page, PRESETS.Extended);
        const queries = page.evaluate(
            () =>
                new Promise<string>((resolve) =>
                    document.addEventListener('ptrn-search', (event) =>
                        resolve((event as CustomEvent<{ query: string }>).detail.query),
                    ),
                ),
        );
        await page.getByRole('searchbox', { name: 'Search' }).fill('passport');
        await page.getByRole('search', { name: 'Search' }).getByRole('button', { name: 'Search' }).click();
        expect(await queries).toBe('passport');
        await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('');

        await mount(page, PRESETS.Basic);
        await expect(page.getByRole('search')).toHaveCount(0);
    },
    secondary: async ({ page }) => {
        await wide(page);
        await mount(page, PRESETS.Extended);
        await expect(page.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '#contact');
        await expect(
            page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Sign in' }),
        ).toHaveCount(0);
    },
    variant: async ({ page }) => {
        await mount(page, PRESETS['Extended with megamenu']);
        const host = page.locator('ptrn-navigation-top');
        await expect(host).toHaveAttribute('variant', 'extended');
        await expect(host).toHaveAttribute('megamenu', '');
        await expect(host.locator('header')).toHaveAttribute('data-variant', 'extended');
        await expect(host.locator('header')).toHaveAttribute('data-megamenu', '');
    },
    'axe-clean': async ({ page }) => {
        await wide(page);
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-navigation-top').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
