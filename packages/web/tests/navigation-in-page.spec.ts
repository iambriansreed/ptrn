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
