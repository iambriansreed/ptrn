import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/ListCollection/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const ITEM = `<ptrn-list-collection-item heading="Annual report" href="#report" description="What we changed this year." date="2026-10-01" meta="Report|PDF, 2.4 MB" tags="Accessibility" thumbnail-src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" thumbnail-alt="A mountain"></ptrn-list-collection-item>`;

// Mirror the presets in the React component's example file, so both implementations are held to the same cases.
const PRESETS = {
    Articles: `<ptrn-list-collection>${ITEM}<ptrn-list-collection-item heading="Second" href="#second" date="2026-11-14"></ptrn-list-collection-item></ptrn-list-collection>`,
    Events: `<ptrn-list-collection date-style="calendar">${ITEM}</ptrn-list-collection>`,
    Condensed: `<ptrn-list-collection condensed>${ITEM}</ptrn-list-collection>`,
    New: `<ptrn-list-collection>${ITEM.replace('<ptrn-list-collection-item ', '<ptrn-list-collection-item is-new ')}</ptrn-list-collection>`,
};

const root = (page: import('@playwright/test').Page) => page.locator('ptrn-list-collection');

describeBehaviors(spec, {
    'renders-items': async ({ page }) => {
        await mount(page, PRESETS.Articles);
        await expect(root(page).getByRole('heading', { level: 3 })).toHaveText(['Annual report', 'Second']);
        await mount(page, `<ptrn-list-collection heading-level="2">${ITEM}</ptrn-list-collection>`);
        await expect(root(page).getByRole('heading', { level: 2 })).toHaveText('Annual report');
    },
    links: async ({ page }) => {
        await mount(
            page,
            `<ptrn-list-collection>${ITEM}<ptrn-list-collection-item heading="Plain"></ptrn-list-collection-item></ptrn-list-collection>`,
        );
        await expect(root(page).getByRole('link', { name: 'Annual report' })).toHaveAttribute('href', '#report');
        await expect(root(page).getByRole('heading', { name: 'Plain' }).getByRole('link')).toHaveCount(0);
    },
    dates: async ({ page }) => {
        await mount(page, PRESETS.Articles);
        const time = root(page).locator('time').first();
        await expect(time).toHaveAttribute('datetime', '2026-10-01');
        await expect(time).toHaveText('October 1, 2026');
    },
    calendar: async ({ page }) => {
        await mount(page, PRESETS.Events);
        const time = root(page).locator('time[data-calendar]');
        await expect(time).toHaveAttribute('datetime', '2026-10-01');
        await expect(time).toHaveText('Oct1');
        await expect(root(page).getByRole('img')).toHaveCount(0);
    },
    'new-tag': async ({ page }) => {
        await mount(page, PRESETS.Articles);
        await expect(root(page).getByText('New', { exact: true })).toHaveCount(0);
        await mount(page, PRESETS.New);
        const topics = root(page).getByRole('list', { name: 'Topics' }).getByRole('listitem');
        await expect(topics).toHaveText(['New', 'Accessibility']);
        await expect(topics.first()).toHaveAttribute('data-new', '');
        await expect(topics.nth(1)).not.toHaveAttribute('data-new');
    },
    'meta-icon': async ({ page }) => {
        await mount(
            page,
            `<ptrn-list-collection><ptrn-list-collection-item heading="Guide" meta="Digital.gov|Guide"><svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg></ptrn-list-collection-item></ptrn-list-collection>`,
        );
        const entries = root(page).getByRole('list', { name: 'More information' }).getByRole('listitem');
        await expect(entries.first().locator('[data-meta-icon][aria-hidden="true"] svg')).toHaveCount(1);
        await expect(entries.first()).toHaveText('Digital.gov');
        await expect(entries.nth(1).locator('svg')).toHaveCount(0);
    },
    condensed: async ({ page }) => {
        await mount(page, PRESETS.Articles);
        await expect(root(page).getByText('What we changed this year.')).toBeVisible();
        await expect(root(page).getByRole('list', { name: 'Topics' })).toHaveCount(1);
        await mount(page, PRESETS.Condensed);
        await expect(root(page).getByText('What we changed this year.')).toHaveCount(0);
        await expect(root(page).locator('img')).toHaveCount(0);
        await expect(root(page).getByRole('list', { name: 'Topics' })).toHaveCount(0);
        await expect(root(page).getByRole('list', { name: 'More information' })).toContainText('PDF, 2.4 MB');
    },
    'passes-attributes': async ({ page }) => {
        await mount(page, `<ptrn-list-collection data-testid="news">${ITEM}</ptrn-list-collection>`);
        expect(await page.getByTestId('news').evaluate((el) => el.tagName)).toBe('PTRN-LIST-COLLECTION');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-list-collection').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
