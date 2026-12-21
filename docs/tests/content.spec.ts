import { test, expect, Page } from '@playwright/test';

import { components, gotoUrl } from './utils';

/**
 * Every page renders its content as content:
 *
 * - No page prints "[object Object]", the mark of an element passed where text was expected. Pages with a Web Component
 *   tab are checked on that tab too, since its content renders only once the tab is open.
 * - Prose lists (markdown pages, descriptions, the typography page) hang their markers in a gutter inside the text
 *   column, as USWDS prose does: padding on the list and markers outside the text. A list with no padding pushes its
 *   bullets out past the column; an inside marker leaves wrapped lines flush with the number.
 * - Every id on the page is unique, so anchors, aria references and the contents nav point at one element.
 * - Every link that leaves the site opens in a new window (target _blank, rel noopener).
 */
const PAGES = [
    '/',
    '/get-started',
    '/components',
    '/tokens',
    '/styles',
    '/typography',
    '/figma-plugin',
    '/ai-readiness',
    '/about',
    '/contributing',
    '/governance',
    '/changelog',
    '/hooks',
    ...components.map((component) => `/components/${component.slug}`),
];

async function objectObjectText(page: Page) {
    return page.evaluate(() =>
        [...document.querySelectorAll('[data-main] *')]
            .filter((element) =>
                [...element.childNodes].some(
                    (child) => child.nodeType === Node.TEXT_NODE && child.textContent?.includes('[object Object]'),
                ),
            )
            .map((element) => element.tagName.toLowerCase() + (element.id ? `#${element.id}` : '')),
    );
}

for (const path of PAGES) {
    test(`${path} renders its content`, async ({ page }) => {
        await gotoUrl(page, path);

        expect.soft(await objectObjectText(page), 'no "[object Object]"').toEqual([]);

        // Components without a web component show the tab disabled.
        const webComponentTab = page.locator('[role="tab"][data-value="web-component"]:not([aria-disabled="true"])');
        if (await webComponentTab.count()) {
            await webComponentTab.first().click();
            await expect(webComponentTab.first()).toHaveAttribute('aria-selected', 'true');
            await page.waitForLoadState('networkidle');
            expect.soft(await objectObjectText(page), 'no "[object Object]" on the Web Component tab').toEqual([]);
        }

        const badLists = await page.evaluate(() =>
            [...document.querySelectorAll('[data-prose] > ul, [data-prose] > ol')]
                .filter((list) => {
                    const style = getComputedStyle(list);
                    return parseFloat(style.paddingLeft) < 8 || style.listStylePosition !== 'outside';
                })
                .map((list) => `${list.tagName.toLowerCase()}: ${list.textContent?.trim().slice(0, 40)}`),
        );

        expect.soft(badLists, 'prose lists hang their markers inside the text column').toEqual([]);

        const duplicateIds = await page.evaluate(() => {
            const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
            return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
        });

        const sameWindowExternalLinks = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLAnchorElement>('a[href]')]
                .filter((link) => /^https?:$/.test(link.protocol) && link.origin !== window.location.origin)
                .filter((link) => link.target !== '_blank' || !link.relList.contains('noopener'))
                .map((link) => link.href),
        );

        expect.soft(sameWindowExternalLinks, 'links that leave the site open in a new window').toEqual([]);

        expect(duplicateIds, 'every id is unique').toEqual([]);
    });
}

test('the footer links the project pages that left the side nav', async ({ page }) => {
    await gotoUrl(page, '/get-started');
    const footer = page.locator('footer[data-footer]');
    for (const name of ['About', 'Contributing', 'Governance', 'Changelog']) {
        await expect(footer.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect(page.locator('[data-navigation]').getByRole('link', { name: 'Contributing' })).toHaveCount(0);
});

// The developer guidelines moved into the contributing page; old links to /guidelines still land on them.
test('/guidelines lands on the code guidelines', async ({ page }) => {
    await gotoUrl(page, '/guidelines');
    await expect(page).toHaveURL(/\/contributing#code-guidelines$/);
    await expect(page.getByRole('heading', { name: 'Code guidelines' })).toBeVisible();
});

// Component pages moved from /<slug> to /components/<slug>; old links still land on them, query and hash included.
test('/button lands on /components/button', async ({ page }) => {
    await gotoUrl(page, '/button?theme=default-dark#examples');
    await expect(page).toHaveURL(/\/components\/button\?theme=default-dark#examples$/);
    await expect(page.getByRole('heading', { level: 1, name: /^Button\b/ }).first()).toBeVisible();
});
