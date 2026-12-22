import { expect, Locator, Page, test } from '@playwright/test';

import { gotoUrl } from '../utils';

// The country list renders only the rows in view, placed by their measured height, and it mounts hidden. jsdom has no
// layout, so only a real browser catches the list stopping short of the chosen country.

/** Opens the demo as an international field and returns its country button. */
async function openDemo(page: Page, framework: string) {
    await gotoUrl(page, `/components/input-phone?framework=${framework}`);
    // The event the docs' own examples use to set props on the main example (ComponentProvider.tsx).
    await page.evaluate(() =>
        document.dispatchEvent(new CustomEvent('componentStateUpdateEvent', { detail: { international: true } })),
    );
    return page.locator('[data-main-example] [data-example-render]').first().getByRole('combobox').first();
}

/** Waits until the whole option is inside the list's visible area. */
const expectInView = (list: Locator, option: Locator) =>
    expect
        .poll(
            async () => {
                const [listBox, optionBox] = await Promise.all([list.boundingBox(), option.boundingBox()]);
                if (!listBox || !optionBox) return Infinity;
                return Math.max(listBox.y - optionBox.y, optionBox.y + optionBox.height - (listBox.y + listBox.height));
            },
            { message: 'pixels of the option outside the list' },
        )
        .toBeLessThanOrEqual(1);

for (const framework of ['react', 'web-component']) {
    test(`input phone list opens with the chosen country in view (${framework})`, async ({ page }) => {
        const button = await openDemo(page, framework);
        const list = page.getByRole('listbox', { name: 'Select country code' });
        const chosen = list.getByRole('option', { selected: true });

        await button.click();
        await expect(chosen).toContainText('United States');
        await expectInView(list, chosen);

        // Reopened after scrolling away, but not so far that the chosen country's row is no longer rendered.
        await list.evaluate((element) => element.scrollBy({ top: -300, behavior: 'instant' }));
        await expect(chosen).not.toBeInViewport();
        await page.keyboard.press('Escape');
        await expect(list).toHaveCount(0);
        await button.click();
        await expectInView(list, chosen);

        // A country near the top, then back down past the rendered rows.
        await page.keyboard.type('can');
        await expectInView(list, list.getByRole('option', { name: 'Canada' }));
        await page.keyboard.press('Enter');
        await button.click();
        await expect(chosen).toContainText('Canada');
        await expectInView(list, chosen);
    });
}
