import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/MenuButton/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const ICON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /></svg>';
const item = (attrs: string, icon = true) =>
    `<ptrn-menu-button-item ${attrs}>${icon ? ICON : ''}</ptrn-menu-button-item>`;

/** Mirrors the presets in `packages/react/src/components/MenuButton/MenuButtonExample.tsx`. */
const PRESETS = {
    'Row actions (icon only)': `<ptrn-menu-button label="Actions for Maya Patel" icon-only placement="bottom-end" variant="tertiary">
        <svg slot="icon" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>
        ${item('label="Edit"')}${item('label="Duplicate"')}${item('label="Archive"')}${item('label="Delete"')}
    </ptrn-menu-button>`,
    Labelled: `<ptrn-menu-button label="More actions">${item('label="Share"')}${item('label="Duplicate"')}${item('label="Archive"')}</ptrn-menu-button>`,
    'Links, subtext and a disabled item': `<ptrn-menu-button label="Account">
        ${item('label="Edit profile" href="#/profile"')}
        ${item('label="Help center" href="#/help" sub-text="Guides and contact"')}
        ${item('label="Export data" disabled sub-text="Available on paid plans"', false)}
        ${item('label="Log out"')}
    </ptrn-menu-button>`,
};

/** Records the label of each `ptrn-select` on the page. */
const recordSelects = (page: Page) =>
    page.evaluateHandle(() => {
        const seen: string[] = [];
        document.addEventListener('ptrn-select', (event) => seen.push((event as CustomEvent).detail.label));
        return seen;
    });

describeBehaviors(spec, {
    'closed-by-default': async ({ page }) => {
        await mount(page, PRESETS.Labelled);
        await expect(page.getByRole('button', { name: 'More actions' })).toHaveAttribute('aria-expanded', 'false');
        await expect(page.getByRole('menu')).toHaveCount(0);
    },
    'opens-on-click': async ({ page }) => {
        await mount(page, PRESETS.Labelled);
        const button = page.getByRole('button', { name: 'More actions' });
        await button.click();
        const menu = page.getByRole('menu');
        await expect(menu).toBeVisible();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        expect(await button.getAttribute('aria-controls')).toBe(await menu.getAttribute('id'));
        await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    },
    'choose-item': async ({ page }) => {
        await mount(page, PRESETS.Labelled);
        const seen = await recordSelects(page);
        const button = page.getByRole('button', { name: 'More actions' });
        await button.click();
        await page.getByRole('menuitem', { name: 'Duplicate' }).click();
        expect(await seen.jsonValue()).toEqual(['Duplicate']);
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(button).toBeFocused();
    },
    'link-item': async ({ page }) => {
        await mount(page, PRESETS['Links, subtext and a disabled item']);
        await page.getByRole('button', { name: 'Account' }).click();
        const link = page.getByRole('menuitem', { name: /Help center/ });
        await expect(link).toHaveAttribute('href', '#/help');
        expect(await link.evaluate((element) => element.tagName)).toBe('A');
        await expect(link).toContainText('Guides and contact');
    },
    'disabled-item': async ({ page }) => {
        await mount(page, PRESETS['Links, subtext and a disabled item']);
        const seen = await recordSelects(page);
        await page.getByRole('button', { name: 'Account' }).click();
        const disabled = page.getByRole('menuitem', { name: /Export data/ });
        await expect(disabled).toHaveAttribute('aria-disabled', 'true');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitem', { name: 'Log out' })).toBeFocused();
        await disabled.click({ force: true });
        expect(await seen.jsonValue()).toEqual([]);
        await expect(page.getByRole('menu')).toBeVisible();
    },
    keyboard: async ({ page }) => {
        await mount(page, PRESETS.Labelled);
        const seen = await recordSelects(page);
        const button = page.getByRole('button', { name: 'More actions' });
        await button.focus();
        await page.keyboard.press('ArrowUp');
        await expect(page.getByRole('menuitem', { name: 'Archive' })).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
        await page.keyboard.press('End');
        await expect(page.getByRole('menuitem', { name: 'Archive' })).toBeFocused();
        await page.keyboard.press('Home');
        await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
        await page.keyboard.press('Escape');
        await button.focus();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
        await page.keyboard.press('Enter');
        expect(await seen.jsonValue()).toEqual(['Share']);
    },
    'escape-closes': async ({ page }) => {
        await mount(page, PRESETS.Labelled);
        const escapes = await page.evaluateHandle(() => {
            const seen: string[] = [];
            document.addEventListener('keydown', (event) => event.key === 'Escape' && seen.push('escape'));
            return seen;
        });
        const button = page.getByRole('button', { name: 'More actions' });
        await button.click();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(button).toBeFocused();
        expect(await escapes.jsonValue()).toEqual([]);
    },
    'outside-click-closes': async ({ page }) => {
        await mount(page, `<p>Outside</p>${PRESETS.Labelled}`);
        await page.getByRole('button', { name: 'More actions' }).click();
        await expect(page.getByRole('menu')).toBeVisible();
        await page.getByText('Outside').click();
        await expect(page.getByRole('menu')).toHaveCount(0);
    },
    disabled: async ({ page }) => {
        await mount(
            page,
            `<ptrn-menu-button label="More actions" disabled>${item('label="Share"')}</ptrn-menu-button>`,
        );
        const button = page.getByRole('button', { name: 'More actions' });
        await expect(button).toBeDisabled();
        await button.click({ force: true });
        await expect(page.getByRole('menu')).toHaveCount(0);
    },
    labelled: async ({ page }) => {
        await mount(page, PRESETS['Row actions (icon only)']);
        const iconButton = page.getByRole('button', { name: 'Actions for Maya Patel' });
        await expect(iconButton).toBeVisible();
        await iconButton.click();
        await expect(page.getByRole('menu', { name: 'Actions for Maya Patel' })).toBeVisible();

        await mount(
            page,
            `<ptrn-menu-button label="Show 5 more pages" menu-label="5 more pages">${item('label="Page"')}</ptrn-menu-button>`,
        );
        const button = page.getByRole('button', { name: 'Show 5 more pages' });
        await expect(button.locator('[data-menu-button-arrow]')).toBeVisible();
        await button.click();
        await expect(page.getByRole('menu', { name: '5 more pages' })).toBeVisible();
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const scan = () => new AxeBuilder({ page }).include('ptrn-menu-button').analyze();
            expect((await scan()).violations).toEqual([]);
            await page.locator('ptrn-menu-button').getByRole('button').click();
            expect((await scan()).violations).toEqual([]);
        }
    },
});
