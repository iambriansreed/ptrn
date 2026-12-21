import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/Popover/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const popover = (
    attributes = '',
    header = 'Saved searches',
    content = 'Save a search to run it again later from the sidebar.',
) =>
    `<div style="padding: 200px 300px"><ptrn-popover header="${header}" content="${content}" ${attributes}><button type="button">Toggle popover</button></ptrn-popover></div><p>Outside</p>`;

/** Mirrors the presets in `packages/react/src/components/Popover/PopoverExample.tsx`. */
const PRESETS = {
    Default: popover(),
    'With call to action': popover('action-label="Got it"'),
    'With both calls to action': popover(
        'action-label="Turn on" secondary-action-label="Not now"',
        'Turn on notifications',
        'Get an email when someone replies to your comments.',
    ),
};

const trigger = (page: Page) => page.getByRole('button', { name: 'Toggle popover' });
const panel = (page: Page) => page.locator('ptrn-popover [data-ptrn="popover"]');

/** Records `ptrn-action` events on the page. */
const recordActions = (page: Page) =>
    page.evaluate(() => {
        (window as unknown as { actions: string[] }).actions = [];
        document.addEventListener('ptrn-action', (event) =>
            (window as unknown as { actions: string[] }).actions.push((event as CustomEvent).detail.action),
        );
    });

test.describe('ptrn-popover', () => {
    test('Tab and Shift+Tab stay in the panel', async ({ page }) => {
        await mount(page, PRESETS['With both calls to action']);
        await trigger(page).click();
        const close = page.getByRole('button', { name: 'Close' });
        await expect(panel(page)).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(close).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Not now' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Turn on' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(close).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(page.getByRole('button', { name: 'Turn on' })).toBeFocused();
    });

    test('Escape and the close button return focus to the trigger', async ({ page }) => {
        await mount(page, PRESETS.Default);
        await trigger(page).click();
        await page.keyboard.press('Escape');
        await expect(panel(page)).toHaveCount(0);
        await expect(trigger(page)).toBeFocused();

        await trigger(page).click();
        await page.getByRole('button', { name: 'Close' }).click();
        await expect(panel(page)).toHaveCount(0);
        await expect(trigger(page)).toBeFocused();
    });

    test('sits 22px above the trigger, with the arrow aimed at it', async ({ page }) => {
        await mount(page, PRESETS.Default);
        await trigger(page).click();
        await expect(panel(page)).toHaveAttribute('data-placement', 'top');
        const [box, button, arrow] = await Promise.all([
            panel(page).boundingBox(),
            trigger(page).boundingBox(),
            page.locator('ptrn-popover [data-ptrn="popover"] > [data-arrow]').boundingBox(),
        ]);
        expect(button!.y - (box!.y + box!.height)).toBeCloseTo(22, 0);
        expect(arrow!.x + arrow!.width / 2).toBeCloseTo(button!.x + button!.width / 2, 0);
    });

    // The panel was placed before the close button's tooltip rendered, at 8px short of its height, so it sat 14px above
    // the trigger until the resize observer moved it a frame or two later (and the test above failed when it looked
    // in between).
    test('is placed at its full height as it opens, not a frame later', async ({ page }) => {
        await mount(page, PRESETS.Default);
        const gap = await page.evaluate(async () => {
            const button = document.querySelector('ptrn-popover button') as HTMLButtonElement;
            button.click();
            // The first frame after opening runs before the resize observer could report the panel's new size.
            await new Promise(requestAnimationFrame);
            const panel = document.querySelector('ptrn-popover')!.shadowRoot!.querySelector('[data-ptrn="popover"]')!;
            return button.getBoundingClientRect().y - panel.getBoundingClientRect().bottom;
        });
        expect(gap).toBeCloseTo(22, 0);
    });

    test('fires ptrn-toggle with the new state', async ({ page }) => {
        await mount(page, PRESETS.Default);
        const events = await page.evaluate(() => {
            const seen: boolean[] = [];
            document.addEventListener('ptrn-toggle', (e) => seen.push((e as CustomEvent).detail.open));
            const button = document.querySelector('ptrn-popover button') as HTMLButtonElement;
            button.click();
            button.click();
            return seen;
        });
        expect(events).toEqual([true, false]);
    });
});

describeBehaviors(spec, {
    'closed-by-default': async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(trigger(page)).toBeVisible();
        await expect(panel(page)).toHaveCount(0);
        await expect(page.getByText('Save a search to run it again later from the sidebar.')).toBeHidden();
    },
    'toggle-on-click': async ({ page }) => {
        await mount(page, PRESETS.Default);
        await trigger(page).click();
        await expect(page.getByText('Saved searches', { exact: true })).toBeVisible();
        await expect(
            page.getByText('Save a search to run it again later from the sidebar.', { exact: true }),
        ).toBeVisible();
        await trigger(page).click();
        await expect(panel(page)).toHaveCount(0);
    },
    'close-button': async ({ page }) => {
        await mount(page, PRESETS.Default);
        await trigger(page).click();
        await page.getByRole('button', { name: 'Close' }).click();
        await expect(panel(page)).toHaveCount(0);
    },
    'outside-click-closes': async ({ page }) => {
        await mount(page, PRESETS.Default);
        await trigger(page).click();
        await expect(panel(page)).toBeVisible();
        await page.getByText('Outside').click();
        await expect(panel(page)).toHaveCount(0);
    },
    'describes-trigger': async ({ page }) => {
        await mount(page, PRESETS.Default);
        const id = await trigger(page).getAttribute('aria-describedby');
        expect(id).toBeTruthy();
        await trigger(page).click();
        await expect(page.locator(`#${id}`)).toHaveText(
            'Saved searches Save a search to run it again later from the sidebar.',
        );
        await expect(trigger(page)).toHaveAccessibleDescription(/Saved searches/);
    },
    'calls-to-action': async ({ page }) => {
        await mount(page, PRESETS['With both calls to action']);
        await recordActions(page);
        await trigger(page).click();
        await page.getByRole('button', { name: 'Turn on' }).click();
        await page.getByRole('button', { name: 'Not now' }).click();
        expect(await page.evaluate(() => (window as unknown as { actions: string[] }).actions)).toEqual([
            'primary',
            'secondary',
        ]);
        await expect(panel(page)).toBeVisible();
    },
    disabled: async ({ page }) => {
        await mount(page, popover('disabled'));
        await expect(trigger(page)).not.toHaveAttribute('aria-describedby');
        await trigger(page).click();
        await expect(panel(page)).toHaveCount(0);
    },
    'focus-moves-in': async ({ page }) => {
        await mount(page, PRESETS.Default);
        await trigger(page).click();
        await expect(panel(page)).toBeFocused();
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            await trigger(page).click();
            await expect(panel(page)).toBeVisible();
            const results = await new AxeBuilder({ page }).include('ptrn-popover').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
