import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/NavigationInPage/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const para = '<p style="height: 600px">Text</p>';

const page = (nav = '<ptrn-navigation-in-page></ptrn-navigation-in-page>') => `
<div style="display: flex; gap: 32px; align-items: flex-start">
    <main style="flex: 1">
        <h1>Apply for a passport</h1>
        <h2>Before you apply</h2>${para}
        <h2 id="in-person">Apply in person</h2>${para}
        <h3>Gather your documents</h3>${para}
        <h3>Pay the fees</h3>${para}
        <h2>Track your application</h2>${para}
    </main>
    <div style="width: 220px">${nav}</div>
</div>`;

/** Mirrors the presets in `packages/react/src/components/NavigationInPage/NavigationInPageExample.tsx`. */
const PRESETS = {
    'Read from the page': page(),
    'Sections only': page('<ptrn-navigation-in-page heading-selector="h2"></ptrn-navigation-in-page>'),
    'Given items': page(`<ptrn-navigation-in-page>
        <ptrn-navigation-in-page-item label="Before you apply" href="#before-you-apply"></ptrn-navigation-in-page-item>
        <ptrn-navigation-in-page-item label="Pay the fees" href="#pay-the-fees" level="3"></ptrn-navigation-in-page-item>
    </ptrn-navigation-in-page>`),
};

const nav = (p: Page) => p.getByRole('navigation', { name: 'On this page' });

describeBehaviors(spec, {
    landmark: async ({ page: p }) => {
        await mount(p, PRESETS['Read from the page']);
        await expect(nav(p)).toBeVisible();
        await expect(p.getByRole('heading', { name: 'On this page', level: 2 })).toBeVisible();
    },
    'heading-level': async ({ page: p }) => {
        await mount(p, page('<ptrn-navigation-in-page heading-level="3"></ptrn-navigation-in-page>'));
        await expect(p.getByRole('heading', { name: 'On this page', level: 3 })).toBeVisible();
        await mount(p, page('<ptrn-navigation-in-page heading-level="h4"></ptrn-navigation-in-page>'));
        await expect(p.getByRole('heading', { name: 'On this page', level: 4 })).toBeVisible();
    },
    'reads-headings': async ({ page: p }) => {
        await mount(p, PRESETS['Read from the page']);
        await expect(nav(p).getByRole('link')).toHaveText([
            'Before you apply',
            'Apply in person',
            'Gather your documents',
            'Pay the fees',
            'Track your application',
        ]);
        await expect(nav(p).getByRole('link').nth(1)).toHaveAttribute('href', '#in-person');
        await expect(p.getByRole('heading', { name: 'Before you apply' })).toHaveAttribute('id', 'before-you-apply');
    },
    'nests-subsections': async ({ page: p }) => {
        await mount(p, PRESETS['Read from the page']);
        await expect(nav(p).locator('li:has(> a:text("Apply in person")) ul a')).toHaveText([
            'Gather your documents',
            'Pay the fees',
        ]);
    },
    empty: async ({ page: p }) => {
        await mount(p, '<ptrn-navigation-in-page content-selector="#missing"></ptrn-navigation-in-page>');
        await expect(p.getByRole('navigation')).toHaveCount(0);
    },
    'tracks-scroll': async ({ page: p }) => {
        await p.setViewportSize({ width: 900, height: 500 });
        await mount(p, PRESETS['Read from the page']);
        await expect(nav(p).getByRole('link', { name: 'Before you apply' })).toHaveAttribute(
            'aria-current',
            'location',
        );
        await p.getByRole('heading', { name: 'Pay the fees' }).evaluate((el) => el.scrollIntoView({ block: 'start' }));
        await expect(nav(p).getByRole('link', { name: 'Pay the fees' })).toHaveAttribute('aria-current', 'location');
        await expect(nav(p).locator('[aria-current]')).toHaveCount(1);
    },
    'click-scrolls': async ({ page: p }) => {
        await p.setViewportSize({ width: 900, height: 500 });
        await mount(p, PRESETS['Read from the page']);
        await nav(p).getByRole('link', { name: 'Track your application' }).click();
        await expect(p.getByRole('heading', { name: 'Track your application' })).toBeInViewport();
        await expect(nav(p).getByRole('link', { name: 'Track your application' })).toHaveAttribute(
            'aria-current',
            'location',
        );
        expect(await p.evaluate(() => location.hash)).toBe('#track-your-application');
    },
    'keeps-route': async ({ page: p }) => {
        // In a hash-routed app, writing the section's id replaced the route, so a reload opened the wrong page.
        await mount(p, PRESETS['Read from the page']);
        await p.evaluate(() => history.replaceState(null, '', '#/help'));
        await nav(p).getByRole('link', { name: 'Track your application' }).click();
        expect(await p.evaluate(() => location.hash)).toBe('#/help');

        await mount(p, page('<ptrn-navigation-in-page keep-url></ptrn-navigation-in-page>'));
        await p.evaluate(() => history.replaceState(null, '', '#start'));
        await nav(p).getByRole('link', { name: 'Track your application' }).click();
        expect(await p.evaluate(() => location.hash)).toBe('#start');

        // A sticky navigation sticks below the header that scroll-offset measures, not under it.
        await mount(p, page('<ptrn-navigation-in-page scroll-offset="64"></ptrn-navigation-in-page>'));
        expect(await p.locator('ptrn-navigation-in-page').evaluate((el) => getComputedStyle(el).top)).toBe('80px');
    },
    'keyboard-focus': async ({ page: p }) => {
        await mount(p, PRESETS['Read from the page']);
        await nav(p).getByRole('link', { name: 'Pay the fees' }).focus();
        await p.keyboard.press('Enter');
        await expect(p.getByRole('heading', { name: 'Pay the fees' })).toBeFocused();
    },
    'axe-clean': async ({ page: p }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(p, html);
            const results = await new AxeBuilder({ page: p }).include('ptrn-navigation-in-page').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
