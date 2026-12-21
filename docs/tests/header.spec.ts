import { test, expect } from '@playwright/test';

import iconsPackage from '../../packages/icons/package.json' with { type: 'json' };
import mcpPackage from '../../packages/mcp/package.json' with { type: 'json' };
import reactPackage from '../../packages/react/package.json' with { type: 'json' };
import stylesPackage from '../../packages/styles/package.json' with { type: 'json' };
import webPackage from '../../packages/web/package.json' with { type: 'json' };
import { gotoUrl } from './utils';

/**
 * The footer names every package the site documents with its version, read from each package at build time, and links
 * to the changelog. The header holds only the site name and its buttons, and on a phone they do not crowd each other.
 */
const documented = [reactPackage, webPackage, stylesPackage, iconsPackage, mcpPackage].map(
    (pkg) => `${pkg.name} ${pkg.version}`,
);

test('the footer names every documented package and links to the changelog', async ({ page }) => {
    await gotoUrl(page, '/get-started');

    await expect(page.locator('[data-navbar]')).not.toContainText(documented[0]);
    await expect(page.locator('[data-footer-packages] li')).toHaveText(documented);
    await expect(page.locator('[data-footer]').getByRole('link', { name: 'Brian Reed' })).toHaveAttribute(
        'href',
        'https://iambrian.com',
    );
    await expect(page.locator('[data-footer] time')).toHaveText(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);

    await page.locator('[data-footer]').getByRole('link', { name: 'Changelog' }).click();

    await expect(page).toHaveURL(/\/changelog$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Changelog' })).toBeVisible();
    await expect(page.locator('[data-main] table').getByRole('row', { name: /@ptrn\/react/ })).toContainText(
        reactPackage.version,
    );
});

test.describe('on a 320px screen', () => {
    test.use({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true });

    test('the header keeps the name and its buttons apart', async ({ page }) => {
        await gotoUrl(page, '/get-started');

        await expect(page.locator('[data-brand]')).toBeVisible();

        const boxes = await page.evaluate(() =>
            [
                '[data-header] > [data-ptrn="button"]',
                '[data-brand]',
                '[data-navbar-right] > [data-ptrn="button"]',
            ].flatMap((selector) =>
                [...document.querySelectorAll(selector)]
                    .filter((element) => element.getBoundingClientRect().width > 0)
                    .map((element) => {
                        const { left, right, top, bottom } = element.getBoundingClientRect();
                        return { selector, left, right, top, bottom };
                    }),
            ),
        );

        const overlaps = boxes.flatMap((a, i) =>
            boxes
                .slice(i + 1)
                .filter(
                    (b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1,
                )
                .map((b) => `${a.selector} overlaps ${b.selector}`),
        );
        expect(overlaps).toEqual([]);
        expect(Math.max(...boxes.map((box) => box.right)), 'nothing runs past the screen').toBeLessThanOrEqual(320);
    });
});
