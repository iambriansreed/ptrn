import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/List/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const CHECK = '<svg viewBox="0 0 24 24" data-icon="check"><circle cx="12" cy="12" r="10" /></svg>';
const CROSS = '<svg viewBox="0 0 24 24" data-icon="cross"><rect width="20" height="20" x="2" y="2" /></svg>';
const ENTRIES =
    '<ptrn-list-entry label="One"></ptrn-list-entry><ptrn-list-entry label="Two"></ptrn-list-entry><ptrn-list-entry label="Three"></ptrn-list-entry>';

// Mirror the presets in the React component's example file, so both implementations are held to the same cases.
const PRESETS = {
    Bulleted: `<ptrn-list>${ENTRIES}</ptrn-list>`,
    Numbered: `<ptrn-list ordered>${ENTRIES}</ptrn-list>`,
    Unstyled: `<ptrn-list variant="unstyled">${ENTRIES}</ptrn-list>`,
    Checklist: `<ptrn-list icon-color="success"><svg slot="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /></svg>${ENTRIES}</ptrn-list>`,
    "Dos and don'ts": `<ptrn-list>
        <ptrn-list-entry label="Use plain language" icon-color="success" icon-label="Do">${CHECK}</ptrn-list-entry>
        <ptrn-list-entry label="Write in all caps" icon-color="error" icon-label="Don't">${CROSS}</ptrn-list-entry>
    </ptrn-list>`,
    'Rich content': `<ptrn-list size="large"><ptrn-list-entry label="Getting there" description="Free parking behind the building.">${CHECK}</ptrn-list-entry></ptrn-list>`,
};

const list = (page: import('@playwright/test').Page) => page.locator('ptrn-list').locator('[part="list"]');

describeBehaviors(spec, {
    'renders-items': async ({ page }) => {
        await mount(page, PRESETS.Bulleted);
        await expect(page.getByRole('listitem')).toHaveText(['One', 'Two', 'Three']);
    },
    ordered: async ({ page }) => {
        await mount(page, PRESETS.Bulleted);
        expect(await list(page).evaluate((el) => el.tagName)).toBe('UL');
        await mount(page, PRESETS.Numbered);
        expect(await list(page).evaluate((el) => el.tagName)).toBe('OL');
    },
    variant: async ({ page }) => {
        await mount(page, PRESETS.Bulleted);
        await expect(page.locator('ptrn-list')).toHaveAttribute('variant', 'default');
        await expect(page.locator('ptrn-list')).toHaveAttribute('size', 'medium');
        await expect(list(page)).toHaveCSS('list-style-type', 'disc');
        await mount(page, PRESETS.Unstyled);
        await expect(list(page)).toHaveCSS('list-style-type', 'none');
        await expect(list(page)).toHaveCSS('padding-left', '0px');
    },
    icons: async ({ page }) => {
        await mount(page, PRESETS.Bulleted);
        await expect(list(page).locator('[data-list-icon]')).toHaveCount(0);
        await mount(
            page,
            `<ptrn-list icon-color="success"><svg slot="icon" viewBox="0 0 24 24" data-icon="list"><circle cx="12" cy="12" r="10" /></svg>${ENTRIES}<ptrn-list-entry label="Four" icon-color="error">${CROSS}</ptrn-list-entry></ptrn-list>`,
        );
        await expect(list(page).locator('[data-icon="list"]')).toHaveCount(3);
        await expect(list(page).locator('[data-icon="cross"]')).toHaveCount(1);
        const colors = await list(page)
            .locator('li')
            .evaluateAll((items) => items.map((li) => li.getAttribute('data-color')));
        expect(colors).toEqual(['success', 'success', 'success', 'error']);
    },
    'icon-label': async ({ page }) => {
        await mount(page, PRESETS["Dos and don'ts"]);
        await expect(page.getByRole('listitem').first()).toHaveText('Do: Use plain language');
        await expect(list(page).locator('[data-list-icon]').first()).toHaveAttribute('aria-hidden', 'true');
    },
    description: async ({ page }) => {
        await mount(page, PRESETS['Rich content']);
        await expect(list(page).getByText('Getting there')).toHaveAttribute('data-title', '');
        await expect(list(page).getByText('Free parking behind the building.')).toBeVisible();
    },
    'passes-attributes': async ({ page }) => {
        // The element hosts the list: attributes and a reference apply to it; the ul or ol inside is part="list".
        await mount(page, `<ptrn-list data-testid="docs">${ENTRIES}</ptrn-list>`);
        await expect(page.getByTestId('docs')).toBeVisible();
        expect(await page.getByTestId('docs').evaluate((el) => el.tagName)).toBe('PTRN-LIST');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-list').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
