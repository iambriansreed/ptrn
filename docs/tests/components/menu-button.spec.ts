import { test, expect } from '@playwright/test';

import { gotoUrl } from '../utils';

// jsdom ignores display, so only a real browser catches focus aimed at the menu while useFloating still hides it.
test('menu button moves focus into its menu, and Escape brings it back', async ({ page }) => {
    await gotoUrl(page, '/components/menu-button');

    const trigger = page.locator('[data-main-example] [data-example] button[aria-haspopup="menu"]').first();
    await trigger.click();

    const menu = page.getByRole('menu', { name: 'Actions for Maya Patel' });
    await expect(menu).toBeVisible();
    const items = menu.getByRole('menuitem');
    await expect(items.first()).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(items.nth(1)).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
});

test('breadcrumb overflow menu takes focus when it opens', async ({ page }) => {
    await gotoUrl(page, '/components/breadcrumb');

    const preset = page.getByRole('button', { name: /6 items/i }).first();
    if (await preset.count()) await preset.click();

    const overflow = page.locator('[data-main-example] [data-example] button[aria-haspopup="menu"]').first();
    await overflow.click();

    const menu = page.getByRole('menu', { name: /more pages/ });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitem').first()).toBeFocused();
});
