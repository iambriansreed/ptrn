// cspell:disable
import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/MenuLanguage/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const item = (attrs: string) => `<ptrn-menu-language-item ${attrs}></ptrn-menu-language-item>`;

const MANY = [
    item('label="English" lang="en" current'),
    item('label="العربية" lang="ar" description="Arabic"'),
    item('label="简体字" lang="zh-Hans" description="Chinese, simplified"'),
    item('label="Español" lang="es" description="Spanish"'),
].join('');

/** Mirrors the presets in `packages/react/src/components/MenuLanguage/MenuLanguageExample.tsx`. */
const PRESETS = {
    'Three or more languages': `<ptrn-menu-language>${MANY}</ptrn-menu-language>`,
    'Two languages': `<ptrn-menu-language>${item('label="English" lang="en" current')}${item('label="Español" lang="es" description="Spanish" href="#es"')}</ptrn-menu-language>`,
    'In a header': `<ptrn-menu-language size="small" variant="tertiary">${MANY}</ptrn-menu-language>`,
    'On a Spanish page': `<ptrn-menu-language label="Idiomas">${item('label="English" lang="en" description="Inglés"')}${item('label="Español" lang="es" current')}${item('label="中文" lang="zh" description="Chino"')}</ptrn-menu-language>`,
};

/** Records each `ptrn-change` detail on the page. */
const recordChanges = (page: import('@playwright/test').Page) =>
    page.evaluateHandle(() => {
        const seen: string[] = [];
        document.addEventListener('ptrn-change', (event) => seen.push((event as CustomEvent).detail.lang));
        return seen;
    });

describeBehaviors(spec, {
    'two-languages': async ({ page }) => {
        await mount(page, PRESETS['Two languages']);
        const link = page.getByRole('link', { name: 'Español' });
        await expect(link).toHaveAttribute('lang', 'es');
        await expect(link).toHaveAttribute('hreflang', 'es');
        await expect(link).toHaveAttribute('href', '#es');
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(page.getByRole('button')).toHaveCount(0);

        // Without an href it is a button that only fires the event.
        await mount(
            page,
            `<ptrn-menu-language>${item('label="English" lang="en" current')}${item('label="Español" lang="es"')}</ptrn-menu-language>`,
        );
        const seen = await recordChanges(page);
        await page.getByRole('button', { name: 'Español' }).click();
        expect(await seen.jsonValue()).toEqual(['es']);
    },
    'opens-menu': async ({ page }) => {
        await mount(page, PRESETS['Three or more languages']);
        const button = page.getByRole('button', { name: 'Languages' });
        await expect(button).toHaveAttribute('aria-haspopup', 'menu');
        await expect(button).toHaveAttribute('aria-expanded', 'false');
        await button.click();
        const menu = page.getByRole('menu', { name: 'Languages' });
        await expect(menu).toBeVisible();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        await expect(menu.getByRole('menuitemradio')).toHaveCount(4);
    },
    'lang-attributes': async ({ page }) => {
        await mount(page, PRESETS['Three or more languages']);
        await page.getByRole('button', { name: 'Languages' }).click();
        const arabic = page.getByRole('menuitemradio', { name: /العربية/ });
        await expect(arabic.locator('[lang="ar"]')).toHaveText('العربية');
        await expect(page.getByRole('menuitemradio', { name: /简体字/ }).locator('[lang="zh-Hans"]')).toHaveText(
            '简体字',
        );
    },
    'current-checked': async ({ page }) => {
        await mount(page, PRESETS['Three or more languages']);
        await page.getByRole('button', { name: 'Languages' }).click();
        const checked = page.locator('[role="menuitemradio"][aria-checked="true"]');
        await expect(checked).toHaveCount(1);
        await expect(checked).toContainText('English');
    },
    choose: async ({ page }) => {
        await mount(page, PRESETS['Three or more languages']);
        const seen = await recordChanges(page);
        const button = page.getByRole('button', { name: 'Languages' });
        await button.click();
        await page.getByRole('menuitemradio', { name: /Español/ }).click();
        expect(await seen.jsonValue()).toEqual(['es']);
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(button).toBeFocused();
    },
    keyboard: async ({ page }) => {
        await mount(page, PRESETS['Three or more languages']);
        const button = page.getByRole('button', { name: 'Languages' });
        await button.focus();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitemradio', { name: /English/ })).toBeFocused();
        await page.keyboard.press('ArrowUp');
        await expect(page.getByRole('menuitemradio', { name: /Español/ })).toBeFocused();
        await page.keyboard.press('Home');
        await expect(page.getByRole('menuitemradio', { name: /English/ })).toBeFocused();
        await page.keyboard.press('End');
        await expect(page.getByRole('menuitemradio', { name: /Español/ })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(button).toBeFocused();

        await page.keyboard.press('ArrowUp');
        await expect(page.getByRole('menuitemradio', { name: /Español/ })).toBeFocused();
    },
    'too-few': async ({ page }) => {
        await mount(page, `<ptrn-menu-language>${item('label="English" lang="en" current')}</ptrn-menu-language>`);
        await expect(page.getByRole('button')).toHaveCount(0);
        await expect(page.getByRole('link')).toHaveCount(0);
    },
    'axe-clean': async ({ page }) => {
        for (const [name, html] of Object.entries(PRESETS)) {
            await mount(page, html);
            expect((await new AxeBuilder({ page }).include('ptrn-menu-language').analyze()).violations).toEqual([]);
            if (name === 'Two languages') continue;
            await page.locator('ptrn-menu-language').getByRole('button').click();
            expect((await new AxeBuilder({ page }).include('ptrn-menu-language').analyze()).violations).toEqual([]);
        }
    },
});
