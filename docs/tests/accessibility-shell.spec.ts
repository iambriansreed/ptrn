import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { gotoUrl } from './utils';

/**
 * The docs shell's accessibility: what a keyboard and a screen reader meet on every page, around the components. The
 * components themselves are checked by the accessibility matrix (`npm run test:a11y`).
 */
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const theme of ['default', 'default-dark']) {
    for (const path of ['/', '/get-started']) {
        test(`${path} has no detectable WCAG violations in ${theme}`, async ({ page }) => {
            await gotoUrl(page, `${path}?theme=${theme}`);
            await expect(page.locator('html')).toHaveAttribute('data-uswds-theme', theme);
            // Contrast is measured on the page as it settles: wait for the web fonts, then let a frame pass so no
            // theme or hover transition is caught halfway.
            await page.evaluate(async () => {
                await document.fonts.ready;
                await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            });

            const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();

            // Each node with axe's own summary, such as a contrast failure's colors and ratio, and for a contrast failure
            // what sits under the text's center, so CI's log says why.
            const found: string[] = [];
            for (const { id, nodes } of violations) {
                for (const node of nodes) {
                    const target = node.target.join(' ');
                    const under =
                        id === 'color-contrast'
                            ? await page.evaluate((selector) => {
                                  const element = document.querySelector(selector);
                                  if (!element) return '';
                                  element.scrollIntoView({ block: 'center', behavior: 'instant' });
                                  const box = element.getBoundingClientRect();
                                  return document
                                      .elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2)
                                      .slice(0, 6)
                                      .map((el) => {
                                          const data = [...el.attributes]
                                              .filter((attribute) => attribute.name.startsWith('data-'))
                                              .map((attribute) => attribute.name)
                                              .join(',');
                                          return `${el.tagName.toLowerCase()}[${data}] ${getComputedStyle(el).backgroundColor}`;
                                      })
                                      .join(' < ');
                              }, target)
                            : '';
                    found.push(
                        `${id}: ${target} (${node.failureSummary?.replace(/\s+/g, ' ')})${under ? ` under: ${under}` : ''}`,
                    );
                }
            }
            expect(found).toEqual([]);
        });
    }
}

test('the skip link is the first stop and moves focus to the main area', async ({ page }) => {
    await gotoUrl(page, '/get-started');

    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();

    await page.keyboard.press('Enter');
    await expect(page.locator('main[data-main]')).toBeFocused();
});

test('the skip link reads against its own fill in dark mode', async ({ page }) => {
    await gotoUrl(page, '/get-started?theme=default-dark');
    await page.keyboard.press('Tab');

    const colors = await page
        .getByRole('link', { name: 'Skip to main content' })
        .evaluate((link) => [getComputedStyle(link).color, getComputedStyle(link).backgroundColor]);

    expect(colors[0], 'text and fill differ').not.toEqual(colors[1]);
});

test("the bar's controls are at least 44px", async ({ page }) => {
    await gotoUrl(page, '/get-started');

    const sizes = await page.locator('[data-navbar] :is(button, [role="combobox"])').evaluateAll((controls) =>
        controls
            .map((control) => control.getBoundingClientRect())
            .filter(({ width }) => width > 0)
            .map(({ width, height }) => Math.min(width, height)),
    );

    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44);
});

test('the side nav is lists of links and marks the current page', async ({ page }) => {
    await gotoUrl(page, '/get-started');

    const navigation = page.getByRole('navigation', { name: 'Site' });
    await expect(navigation.getByRole('menu')).toHaveCount(0);
    await expect(navigation.getByRole('list').first()).toBeVisible();
    await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
    await expect(navigation.locator('[aria-current="page"]')).toHaveAttribute('href', '/get-started');
});

test('a link to another page moves focus to the main area', async ({ page }) => {
    await gotoUrl(page, '/get-started');

    const link = page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'Typography' });
    await link.focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/typography$/);
    await expect(page.locator('main[data-main]')).toBeFocused();
});

test('closing search returns focus to the search button', async ({ page }) => {
    await gotoUrl(page, '/get-started');

    const button = page.locator('[data-search-button]');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
});

test('the "On this page" button says whether its list is open, and Escape closes it', async ({ page }) => {
    await gotoUrl(page, '/get-started');

    const button = page.locator('[data-nav-button]');
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.locator('[data-nav-contents]')).toHaveCount(0);
});
