import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/BottomNavigation/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** An icon in the shape of the `@ptrn/icons` files: a viewBox and no size of its own. */
const svg = (shape: string, id: string) =>
    `<svg data-icon-id="${id}" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="currentColor">${shape}</svg>`;
const OUTLINE = (id: string) => svg('<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" />', id);
const FILLED = (id: string) => svg('<circle cx="8" cy="8" r="6" />', id);
const slotted = (icon: string, slot: string) => icon.replace('<svg', `<svg slot="${slot}"`);

type Option = { value: string; label: string; disabled?: boolean; badge?: number; icons?: boolean };

const bar = (options: Option[], attributes = 'label="Main navigation" value="1"') =>
    `<ptrn-bottom-navigation ${attributes}>${options
        .map(
            ({ value, label, disabled, badge, icons = true }) =>
                `<ptrn-bottom-navigation-item value="${value}" label="${label}"${disabled ? ' disabled' : ''}${
                    badge ? ` badge="${badge}"` : ''
                }>${
                    icons
                        ? slotted(OUTLINE(`${value}-icon`), 'icon') +
                          slotted(FILLED(`${value}-selected`), 'icon-selected')
                        : ''
                }</ptrn-bottom-navigation-item>`,
        )
        .join('')}</ptrn-bottom-navigation>`;

const OPTIONS: Option[] = [
    { value: '1', label: 'Item 1' },
    { value: '2', label: 'Item 2', disabled: true },
    { value: '3', label: 'Item 3' },
];

/** Mirrors the presets in `packages/react/src/components/BottomNavigation/BottomNavigationExample.tsx`. */
const PRESETS = {
    'Three options': bar([OPTIONS[0], { value: '2', label: 'Item 2' }, OPTIONS[2]]),
    'Five options': bar(
        ['1', '2', '3', '4', '5'].map((value) => ({ value, label: `Item ${value} with a longer label` })),
    ),
    'Elevated with a badge': bar(
        [OPTIONS[0], { value: '2', label: 'Item 2', badge: 3 }, OPTIONS[2]],
        'label="Main navigation" value="1" variant="elevated"',
    ),
    'Disabled option': bar(OPTIONS.slice(0, 2)),
};

const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true });

/** Records `ptrn-change` values on the page. */
const recordChanges = (page: Page) =>
    page.evaluate(() => {
        (window as unknown as { changes: string[] }).changes = [];
        document.addEventListener('ptrn-change', (event) =>
            (window as unknown as { changes: string[] }).changes.push((event as CustomEvent).detail.value),
        );
    });
const changes = (page: Page) => page.evaluate(() => (window as unknown as { changes: string[] }).changes);

/** The ids of the icons a destination shows. */
const shownIcons = (page: Page, name: string) =>
    tab(page, name).evaluate((item) =>
        [...item.querySelectorAll('svg')].filter((icon) => icon.checkVisibility()).map((icon) => icon.dataset.iconId),
    );

test.describe('ptrn-bottom-navigation', () => {
    test('stretches the destinations across the bar, at the bar height', async ({ page }) => {
        await mount(page, `<div style="width: 400px">${PRESETS['Three options']}</div>`);
        const widths = await page.getByRole('tab').evaluateAll((tabs) => tabs.map((t) => t.getBoundingClientRect()));
        expect(widths.every((box) => box.height === 52)).toBe(true);
        expect(Math.round(widths.reduce((sum, box) => sum + box.width, 0))).toBe(400 - 16);
    });

    test('marks the selected destination with a short line at the top', async ({ page }) => {
        await page.setViewportSize({ width: 400, height: 600 });
        await mount(page, PRESETS['Three options']);
        const line = await tab(page, 'Item 1').evaluate((item) => {
            const after = getComputedStyle(item.shadowRoot!.querySelector('[data-tab]')!, '::after');
            return { width: after.width, height: after.height, top: after.top };
        });
        expect(line).toEqual({ width: '24px', height: '2px', top: '0px' });
    });
});

const LINKS = `<ptrn-bottom-navigation label="Main navigation" value="requests">${[
    ['home', 'Home', ''],
    ['requests', 'Requests', ' badge="2" badge-label="need info"'],
    ['help', 'Help', ''],
]
    .map(
        ([value, label, extra]) =>
            `<ptrn-bottom-navigation-item value="${value}" label="${label}" href="#/${value}"${extra}>${slotted(
                OUTLINE(`${value}-icon`),
                'icon',
            )}</ptrn-bottom-navigation-item>`,
    )
    .join('')}</ptrn-bottom-navigation>`;

describeBehaviors(spec, {
    links: async ({ page }) => {
        await mount(page, LINKS);
        await page.evaluate(() => {
            (window as unknown as { seen: string[] }).seen = [];
            document.addEventListener('ptrn-change', (event) =>
                (window as unknown as { seen: string[] }).seen.push((event as CustomEvent).detail.value),
            );
        });
        await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
        await expect(page.getByRole('tablist')).toHaveCount(0);
        await expect(page.getByRole('link')).toHaveCount(3);
        const requests = page.getByRole('link', { name: /^Requests ?, 2 need info$/ });
        await expect(requests).toHaveAttribute('aria-current', 'page');
        await expect(requests).toHaveAttribute('href', '#/requests');
        await expect(page.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');

        await page.keyboard.press('Tab');
        await expect(page.getByRole('link', { name: 'Home' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(requests).toBeFocused();

        await page.getByRole('link', { name: 'Help' }).click();
        await expect(page).toHaveURL(/#\/help$/);
        expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(['help']);
    },
    'badge-on-icon': async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 700 });
        await mount(page, LINKS);
        const item = page.locator('ptrn-bottom-navigation-item[value="requests"]');
        const [itemBox, badgeBox, iconBox] = await Promise.all([
            item.boundingBox(),
            item.locator('[data-badge]').boundingBox(),
            item.locator('[data-icon]').first().boundingBox(),
        ]);
        if (!itemBox || !badgeBox || !iconBox) throw new Error('missing box');
        // Inside the bar, and level with the icon rather than under the label.
        expect(badgeBox.y).toBeGreaterThanOrEqual(itemBox.y);
        expect(badgeBox.y + badgeBox.height).toBeLessThanOrEqual(itemBox.y + itemBox.height);
        expect(badgeBox.y).toBeLessThan(iconBox.y + iconBox.height);
    },
    'renders-destinations': async ({ page }) => {
        await mount(page, PRESETS['Three options']);
        await expect(page.getByRole('tablist', { name: 'Main navigation' })).toBeVisible();
        await expect(page.getByRole('tab')).toHaveCount(3);
        for (const name of ['Item 1', 'Item 2', 'Item 3']) {
            await expect(tab(page, name)).not.toHaveAttribute('aria-controls');
        }
    },
    selected: async ({ page }) => {
        await mount(page, bar(OPTIONS, 'label="Main navigation" value="3"'));
        await expect(tab(page, 'Item 3')).toHaveAttribute('aria-selected', 'true');
        await expect(tab(page, 'Item 1')).toHaveAttribute('aria-selected', 'false');
        expect(await shownIcons(page, 'Item 3')).toEqual(['3-selected']);
        expect(await shownIcons(page, 'Item 1')).toEqual(['1-icon']);
    },
    'click-selects': async ({ page }) => {
        await mount(page, bar(OPTIONS));
        await recordChanges(page);
        await tab(page, 'Item 3').click();
        expect(await changes(page)).toEqual(['3']);
        await expect(page.locator('ptrn-bottom-navigation')).toHaveAttribute('value', '3');
    },
    disabled: async ({ page }) => {
        await mount(page, bar(OPTIONS));
        await recordChanges(page);
        await expect(tab(page, 'Item 2')).toHaveAttribute('aria-disabled', 'true');
        await tab(page, 'Item 2').click({ force: true });
        expect(await changes(page)).toEqual([]);
        await expect(tab(page, 'Item 1')).toHaveAttribute('aria-selected', 'true');
    },
    'arrow-keys': async ({ page }) => {
        await mount(page, bar(OPTIONS));
        await page.keyboard.press('Tab');
        await expect(tab(page, 'Item 1')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(tab(page, 'Item 3')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(tab(page, 'Item 1')).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(tab(page, 'Item 3')).toBeFocused();
    },
    'enter-space-select': async ({ page }) => {
        await mount(page, bar(OPTIONS));
        await recordChanges(page);
        await page.keyboard.press('Tab');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Enter');
        expect(await changes(page)).toEqual(['3']);
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Space');
        expect(await changes(page)).toEqual(['3', '1']);
    },
    'needs-two': async ({ page }) => {
        await mount(page, bar([OPTIONS[0]]));
        await expect(page.getByRole('tablist')).toHaveCount(0);
        await expect(page.getByRole('tab')).toHaveCount(0);
    },
    fixed: async ({ page }) => {
        await mount(page, PRESETS['Three options']);
        const host = page.locator('ptrn-bottom-navigation');
        await expect(host.locator('[data-spacer]')).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.style.scrollPaddingBottom)).toBe('');

        await host.evaluate((element) => element.setAttribute('mode', 'fixed'));
        await expect(host.locator('[data-mode="fixed"]')).toHaveCSS('position', 'fixed');
        const spacer = host.locator('[data-spacer]');
        await expect(spacer).toHaveAttribute('aria-hidden', 'true');
        expect((await spacer.boundingBox())!.height).toBe(52);
        expect((await page.getByRole('tablist').boundingBox())!.y).toBe(page.viewportSize()!.height - 52);
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingBottom)).toBe('52px');

        // Back to inline, or removed, the page is left as it was.
        await host.evaluate((element) => element.setAttribute('mode', 'inline'));
        expect(await page.evaluate(() => document.documentElement.style.scrollPaddingBottom)).toBe('');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            for (const mode of ['inline', 'fixed']) {
                await mount(page, html.replace('<ptrn-bottom-navigation ', `<ptrn-bottom-navigation mode="${mode}" `));
                const results = await new AxeBuilder({ page }).include('ptrn-bottom-navigation').analyze();
                expect(results.violations).toEqual([]);
            }
        }
    },
});
