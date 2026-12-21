import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/Modal/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const modal = (attributes = '', content = 'Example Modal') =>
    `<button type="button" onclick="document.querySelector('ptrn-modal').open = true">Open</button>
    <ptrn-modal header="Example header" description="Example description" ${attributes}>${content}</ptrn-modal>`;

/** Mirrors the presets in `packages/react/src/components/Modal/ModalExample.tsx`. */
const PRESETS = {
    'Modal (confirmation)': modal(
        'open action-label="Confirm" cancel-button="Cancel"',
        '<p>We will send a confirmation link to your new address.</p>',
    ),
    'Modal (scrolling)': modal(
        'open',
        `<div style="display: flex; flex-direction: column"><p>Choose as many as you need. You can change them later in settings.</p>${Array.from(
            { length: 30 },
            (_, index) => `<ptrn-list-item label="Option ${index + 1}"></ptrn-list-item>`,
        ).join('')}</div>`,
    ),
};

/** Records `ptrn-close` reasons and `ptrn-action` events on the page. */
const record = (page: Page) =>
    page.evaluate(() => {
        const log: string[] = [];
        (window as unknown as { log: string[] }).log = log;
        document.addEventListener('ptrn-close', (event) => log.push(`close:${(event as CustomEvent).detail.reason}`));
        document.addEventListener('ptrn-action', () => log.push('action'));
    });
const logged = (page: Page) => page.evaluate(() => (window as unknown as { log: string[] }).log);
const dialog = (page: Page) => page.getByRole('dialog');

test.describe('ptrn-modal', () => {
    test('a long content scrolls inside the modal, which stays within the screen', async ({ page }) => {
        await mount(page, `<!doctype html>${PRESETS['Modal (scrolling)']}`);
        const box = await page.locator('ptrn-modal ptrn-dialog [data-dialog-box]').boundingBox();
        expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
        const main = page.locator('ptrn-modal [data-modal-main]');
        expect(await main.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    });

    // The contained cap was a percentage of the box, whose height follows its content, so it never applied: the box
    // stayed inside its container while the modal in it ran thousands of pixels past it and nothing scrolled.
    test('contained, a long content scrolls inside the modal, which stays within its container', async ({ page }) => {
        const paragraphs = Array.from({ length: 60 }, (_, index) => `<p>Paragraph ${index + 1}</p>`).join('');
        await mount(
            page,
            `<div id="host" style="position: relative; height: 400px">${modal('contained open', paragraphs)}</div>`,
        );
        const [host, box, content] = await Promise.all([
            page.locator('#host').boundingBox(),
            page.locator('ptrn-modal ptrn-dialog [data-dialog-box]').boundingBox(),
            page.locator("ptrn-modal [data-ptrn='modal']").boundingBox(),
        ]);
        expect(box!.y).toBeGreaterThanOrEqual(host!.y);
        expect(box!.y + box!.height).toBeLessThanOrEqual(host!.y + host!.height);
        expect(content!.height).toBeLessThanOrEqual(box!.height);
        expect(content!.y + content!.height).toBeLessThanOrEqual(host!.y + host!.height);
        const main = page.locator('ptrn-modal [data-modal-main]');
        expect(await main.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    });

    test('the footer puts the call to action last in a row, the cancel button before it', async ({ page }) => {
        await mount(page, PRESETS['Modal (confirmation)']);
        const [action, cancel] = await Promise.all([
            page.getByRole('button', { name: 'Confirm' }).boundingBox(),
            page.getByRole('button', { name: 'Cancel' }).boundingBox(),
        ]);
        expect(action!.x).toBeGreaterThan(cancel!.x);
        expect(action!.y).toBe(cancel!.y);
    });

    test('closing returns focus to the opener', async ({ page }) => {
        await mount(page, modal());
        await page.getByRole('button', { name: 'Open' }).click();
        await expect(dialog(page)).toBeVisible();
        await page.getByRole('button', { name: 'close' }).click();
        await expect(dialog(page)).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Open' })).toBeFocused();
    });
});

describeBehaviors(spec, {
    'closed-by-default': async ({ page }) => {
        await mount(page, modal());
        await expect(dialog(page)).toHaveCount(0);
        await expect(page.getByText('Example Modal')).toBeHidden();
    },
    'header-and-description': async ({ page }) => {
        await mount(page, modal('open'));
        const named = page.getByRole('dialog', { name: 'Example header' });
        await expect(named).toBeVisible();
        await expect(named).toHaveAccessibleDescription('Example description');
        await expect(named).toHaveAttribute('aria-modal', 'true');
        await expect(page.getByText('Example header')).toBeVisible();
    },
    'close-button': async ({ page }) => {
        await mount(page, modal('open'));
        await record(page);
        await page.getByRole('button', { name: 'close' }).click();
        expect(await logged(page)).toEqual(['close:close']);
        await expect(dialog(page)).toHaveCount(0);
    },
    'call-to-action': async ({ page }) => {
        await mount(page, modal('open action-label="Confirm"'));
        await record(page);
        const confirm = page.getByRole('button', { name: 'Confirm' });
        await confirm.click();
        expect(await logged(page)).toEqual(['action']);
        expect(await confirm.evaluate((el) => !!el.closest('[data-modal-footer]'))).toBe(false);
        await expect(page.locator('ptrn-modal [data-modal-footer] ptrn-button[label="Confirm"]')).toHaveCount(1);
        await expect(dialog(page)).toBeVisible();
    },
    'cancel-button': async ({ page }) => {
        await mount(page, modal('open action-label="Confirm" cancel-button'));
        await record(page);
        await page.getByRole('button', { name: 'Cancel' }).click();
        expect(await logged(page)).toEqual(['close:cancel']);

        await mount(page, modal('open action-label="Confirm" cancel-button="Not now"'));
        await expect(page.getByRole('button', { name: 'Not now' })).toBeVisible();
    },
    'no-footer': async ({ page }) => {
        await mount(page, modal('open cancel-button'));
        await expect(page.locator('ptrn-modal [data-modal-footer]')).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Cancel' })).toHaveCount(0);
    },
    'escape-closes': async ({ page }) => {
        await mount(page, modal('open'));
        await record(page);
        await expect(page.locator('ptrn-modal [data-dialog-box]')).toBeFocused();
        await page.keyboard.press('Escape');
        expect(await logged(page)).toEqual(['close:escape']);
        await expect(dialog(page)).toHaveCount(0);
    },
    'focus-moves-in': async ({ page }) => {
        await mount(page, modal('action-label="Confirm"'));
        await page.getByRole('button', { name: 'Open' }).click();
        await expect(page.getByRole('button', { name: 'Confirm' })).toBeFocused();

        // The close button is the only control, so the modal itself takes focus.
        await mount(page, modal());
        await page.getByRole('button', { name: 'Open' }).click();
        await expect(page.locator('ptrn-modal [data-dialog-box]')).toBeFocused();

        // Focus on a destructive action meant Enter deleted at once; it starts on the safe choice instead.
        await mount(page, modal('action-label="Delete" action-destructive cancel-button="Keep them"'));
        await page.getByRole('button', { name: 'Open' }).click();
        await expect(page.getByRole('button', { name: 'Keep them' })).toBeFocused();

        await mount(page, modal('action-label="Delete" action-destructive'));
        await page.getByRole('button', { name: 'Open' }).click();
        await expect(page.locator('ptrn-modal [data-dialog-box]')).toBeFocused();
    },
    'return-focus': async ({ page }) => {
        const after = '<button type="button" id="after">After</button>';
        const openModal = async () => {
            await page.getByRole('button', { name: 'Open' }).click();
            await expect(dialog(page)).toBeVisible();
        };

        // The return-focus attribute is a selector, passed on to the dialog and looked up as it closes.
        await mount(page, modal('return-focus="#after"') + after);
        await openModal();
        await page.getByRole('button', { name: 'close' }).click();
        await expect(dialog(page)).toHaveCount(0);
        await expect(page.locator('#after')).toBeFocused();

        // The returnFocus property is an element.
        await mount(page, modal() + after);
        await page.locator('ptrn-modal').evaluate((el) => {
            (el as HTMLElement & { returnFocus: HTMLElement | null }).returnFocus =
                document.querySelector<HTMLElement>('#after');
        });
        await openModal();
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toHaveCount(0);
        await expect(page.locator('#after')).toBeFocused();

        // Without it, focus goes back to the opener.
        await mount(page, modal() + after);
        await openModal();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: 'Open' })).toBeFocused();
    },
    'axe-clean': async ({ page }) => {
        // The box and the scrim fade in, and axe measures contrast on what is painted: without motion they are there at once.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            await expect(dialog(page)).toBeVisible();
            const results = await new AxeBuilder({ page }).include('ptrn-modal').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
