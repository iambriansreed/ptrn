import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/Snackbar/spec';
import { textLayout } from './computed';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const ICON = '<svg slot="icon" viewBox="0 0 16 16" data-testid="icon"><circle cx="8" cy="8" r="6" /></svg>';

const snackbar = (attributes = 'open', content = '') =>
    `<button type="button" id="opener" onclick="document.querySelector('ptrn-snackbar').open = true">Open</button>
    <ptrn-snackbar text="Saved" ${attributes}>${content}</ptrn-snackbar>`;

/** The React example has no presets; these are the states its suite checks with axe. */
const PRESETS = {
    Default: snackbar('open'),
    'With icon': snackbar('open', ICON),
    'Focus trap': snackbar('open focus-trap'),
};

const alert = (page: Page) => page.getByRole('alert');

/** Records `ptrn-close` reasons on the page. */
const recordCloses = (page: Page) =>
    page.evaluate(() => {
        (window as unknown as { closes: string[] }).closes = [];
        document.addEventListener('ptrn-close', (event) =>
            (window as unknown as { closes: string[] }).closes.push((event as CustomEvent).detail.reason),
        );
    });
const closes = (page: Page) => page.evaluate(() => (window as unknown as { closes: string[] }).closes);

/** A paused clock, so only `page.clock.runFor` moves time. Call it before `mount`. */
const pauseClock = async (page: Page) => {
    await page.clock.install({ time: new Date('2030-01-01T00:00:00Z') });
    await page.clock.pauseAt(new Date('2030-01-01T00:00:01Z'));
};

/** Sends a message to the page's `ptrn-snackbar-manager`, as `sendSnackbar()` does. */
const send = (page: Page, options: unknown) =>
    page.evaluate((detail) => {
        document.dispatchEvent(new CustomEvent('ptrn-snackbar-send', { detail }));
    }, options);

test.describe('ptrn-snackbar', () => {
    test('sits at the bottom center of the screen, 600px wide and 56px tall', async ({ page }) => {
        await mount(page, snackbar());
        const box = await page.locator('ptrn-snackbar [data-snackbar-content]').boundingBox();
        const viewport = page.viewportSize()!;
        expect([box!.width, box!.height]).toEqual([600, 56]);
        expect(box!.x + box!.width / 2).toBeCloseTo(viewport.width / 2, 0);
        expect(box!.y + box!.height).toBeCloseTo(viewport.height - 8, 0);
    });

    test('the page behind stays clickable', async ({ page }) => {
        await mount(page, `${snackbar('open timeout="60000"')}<button type="button" id="other">Other</button>`);
        await page.locator('#other').click();
    });

    test('with focus-trap, closing returns focus to the opener', async ({ page }) => {
        await mount(page, snackbar('focus-trap'));
        await page.locator('#opener').click();
        await expect(page.getByRole('button', { name: 'Dismiss' })).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(alert(page)).toHaveCount(0);
        await expect(page.locator('#opener')).toBeFocused();
    });

    // Closing used to focus the opener whenever focus was on the page body. Without a trap the snackbar never had
    // focus, so a timeout pulled focus back to the opener after the user had moved on.
    test('without focus-trap, closing leaves focus alone unless it was in the snackbar', async ({ page }) => {
        await pauseClock(page);
        await mount(page, snackbar('timeout="2000"'));
        await page.locator('#opener').click();
        await expect(alert(page)).toBeVisible();
        await page.locator('#opener').blur();
        await page.clock.runFor(2000);
        await expect(alert(page)).toHaveCount(0);
        expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);

        // Using the dismiss button put focus in it, so closing returns focus to the opener.
        await page.locator('#opener').click();
        await page.getByRole('button', { name: 'Dismiss' }).click();
        await expect(alert(page)).toHaveCount(0);
        await expect(page.locator('#opener')).toBeFocused();
    });

    // The bar was 600px wide on any screen, and the text was cut to one line with the rest in a hover tooltip, which a
    // phone cannot show.
    test('on a phone, the bar fits the screen and a long text wraps onto more lines', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 700 });
        const text = 'Your changes were saved, and everyone on the project will see them the next time they open it.';
        await mount(page, `<ptrn-snackbar open text="${text}"></ptrn-snackbar>`);
        const content = (await page.locator('ptrn-snackbar [data-snackbar-content]').boundingBox())!;
        expect(content.x).toBeGreaterThanOrEqual(0);
        expect(content.x + content.width).toBeLessThanOrEqual(375);

        const label = page.locator('ptrn-snackbar [data-label]');
        await expect(label).toHaveText(text);
        const layout = await textLayout(label, '[data-snackbar-content]');
        expect(layout).toMatchObject({ clipped: false, ellipsis: false, inside: true });
        expect(layout.lines).toBeGreaterThan(1);

        await label.hover();
        await expect(page.locator('ptrn-snackbar [data-ptrn="tooltip"]')).toHaveCount(0);
    });
});

describeBehaviors(spec, {
    'closed-by-default': async ({ page }) => {
        await mount(page, snackbar(''));
        await expect(alert(page)).toHaveCount(0);
    },
    'shows-text': async ({ page }) => {
        await mount(page, snackbar());
        await expect(alert(page)).toHaveText(/Saved/);
        // In the top layer, like React's portal at the end of the document.
        expect(
            await page.locator('ptrn-snackbar [data-ptrn="snackbar"]').evaluate((el) => el.matches(':popover-open')),
        ).toBe(true);
    },
    'dismiss-button': async ({ page }) => {
        await mount(page, snackbar());
        await recordCloses(page);
        await page.getByRole('button', { name: 'Dismiss' }).click();
        expect(await closes(page)).toEqual(['dismiss']);
        await expect(alert(page)).toHaveCount(0);

        await mount(page, snackbar('open close-button-label="Got it"'));
        await expect(page.getByRole('button', { name: 'Got it' })).toBeVisible();
    },
    'no-dismiss-button': async ({ page }) => {
        await mount(page, snackbar('open hide-close-button timeout="1000"'));
        await expect(alert(page)).toBeVisible();
        await expect(alert(page).getByRole('button')).toHaveCount(0);
    },
    'auto-dismiss': async ({ page }) => {
        await pauseClock(page);
        await mount(page, snackbar('open timeout="2000"'));
        await recordCloses(page);
        await page.clock.runFor(1999);
        expect(await closes(page)).toEqual([]);
        await expect(alert(page)).toBeVisible();
        await page.clock.runFor(1);
        expect(await closes(page)).toEqual(['timeout']);
        await expect(alert(page)).toHaveCount(0);

        // Re-rendering while open (new text, and open and timeout set again to the same values, as a framework does on
        // each render) does not restart the wait: it still ends 2000ms after opening.
        await mount(page, snackbar('open timeout="2000"'));
        await recordCloses(page);
        for (let elapsed = 0; elapsed < 1500; elapsed += 500) {
            await page.clock.runFor(500);
            await page.locator('ptrn-snackbar').evaluate((el, text) => {
                el.setAttribute('text', text);
                el.setAttribute('open', '');
                el.setAttribute('timeout', '2000');
            }, `Saved ${elapsed}`);
            await expect(alert(page)).toHaveText(new RegExp(`Saved ${elapsed}`));
        }
        await page.clock.runFor(499);
        expect(await closes(page)).toEqual([]);
        await page.clock.runFor(1);
        expect(await closes(page)).toEqual(['timeout']);
    },
    'icon-decorative': async ({ page }) => {
        await mount(page, snackbar('open', ICON));
        await expect(page.getByTestId('icon')).toBeVisible();
        await expect(page.locator('ptrn-snackbar [data-snackbar-icon]')).toHaveAttribute('aria-hidden', 'true');
    },
    'focus-moves-in': async ({ page }) => {
        // Without a dismiss button there is nothing tabbable, so focus falls back to the content itself.
        await mount(page, snackbar('focus-trap hide-close-button timeout="5000"'));
        await page.locator('#opener').click();
        await expect(alert(page)).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(alert(page)).toBeFocused();
    },
    'focus-stays': async ({ page }) => {
        // No focus-trap: a status message is announced without taking focus. Focus used to move in unless told not to.
        await mount(page, snackbar(''));
        await page.locator('#opener').click();
        await expect(alert(page)).toHaveText(/Saved/);
        // Give a trap the moment it would take to move focus, then check it never did.
        await page.waitForTimeout(100);
        await expect(page.locator('#opener')).toBeFocused();
        // Tab leaves the opener for the snackbar's dismiss button and on, as for anything else on the page.
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Dismiss' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Dismiss' })).not.toBeFocused();
    },
    managed: async ({ page }) => {
        await pauseClock(page);
        await mount(
            page,
            '<button type="button" id="opener">Save</button><ptrn-snackbar-manager></ptrn-snackbar-manager>',
        );
        await page.locator('#opener').focus();
        await send(page, { text: 'Managed message' });
        await expect(alert(page)).toHaveText(/Managed message/);
        await expect(page.locator('#opener')).toBeFocused();
        await send(page, 'Just text');
        await expect(alert(page)).toHaveText(/Just text/);
        await page.evaluate(() => document.dispatchEvent(new CustomEvent('ptrn-snackbar-clear')));
        await expect(alert(page)).toHaveCount(0);

        // A new message replaces the one showing and gets its own full timeout.
        await send(page, { text: 'First', timeout: 2000 });
        await expect(alert(page)).toHaveText(/First/);
        await page.clock.runFor(1500);
        await send(page, { text: 'Second', timeout: 2000 });
        await expect(alert(page)).toHaveText(/Second/);
        await page.clock.runFor(1500);
        await expect(alert(page)).toHaveText(/Second/);
        await page.clock.runFor(500);
        await expect(alert(page)).toHaveCount(0);

        // focusTrap opts in to moving focus into the message.
        await send(page, { text: 'Confirm', focusTrap: true });
        await expect(page.getByRole('button', { name: 'Dismiss' })).toBeFocused();
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            await expect(alert(page)).toBeVisible();
            const results = await new AxeBuilder({ page }).include('ptrn-snackbar').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
