import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { spec } from '../../react/src/components/ButtonGroup/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const BACK_CONTINUE = '<ptrn-button variant="secondary">Back</ptrn-button><ptrn-button>Continue</ptrn-button>';

// Mirror the presets in the React component's example file, so both implementations are held to the same cases.
const PRESETS = {
    Default: `<ptrn-button-group>${BACK_CONTINUE}</ptrn-button-group>`,
    Segmented: `<ptrn-button-group variant="segmented"><ptrn-button>Map</ptrn-button><ptrn-button variant="secondary">Hybrid</ptrn-button><ptrn-button variant="secondary">Satellite</ptrn-button></ptrn-button-group>`,
    Spread: `<ptrn-button-group align="spread">${BACK_CONTINUE}</ptrn-button-group>`,
    Fill: `<ptrn-button-group width="fill"><ptrn-button variant="secondary">Cancel</ptrn-button><ptrn-button>Send</ptrn-button></ptrn-button-group>`,
    Docked: `<ptrn-button-group width="fill" docked><ptrn-button variant="secondary">Cancel</ptrn-button><ptrn-button>Send</ptrn-button></ptrn-button-group>`,
};

const group = (page: import('@playwright/test').Page) => page.locator('ptrn-button-group');

test.describe('ptrn-button-group', () => {
    test('stacks full width below 480px and sits in a row above', async ({ page }) => {
        await page.setViewportSize({ width: 400, height: 600 });
        await mount(page, PRESETS.Default);
        const [back, next] = await page.locator('ptrn-button').all();
        expect((await back.boundingBox())!.y).toBeLessThan((await next.boundingBox())!.y);
        expect((await back.boundingBox())!.width).toBe((await group(page).boundingBox())!.width);

        await page.setViewportSize({ width: 800, height: 600 });
        await expect.poll(async () => (await back.boundingBox())!.y).toBe((await next.boundingBox())!.y);
    });

    test('segments square their inner corners', async ({ page }) => {
        await page.setViewportSize({ width: 800, height: 600 });
        await mount(page, PRESETS.Segmented);
        const corners = await page.locator('ptrn-button').evaluateAll((buttons) =>
            buttons.map((button) => {
                const inner = button.shadowRoot!.querySelector('[data-ptrn="button"]')!;
                const style = getComputedStyle(inner);
                return [style.borderTopLeftRadius, style.borderTopRightRadius];
            }),
        );
        expect(corners[0][0]).not.toBe('0px');
        expect(corners[0][1]).toBe('0px');
        expect(corners[1]).toEqual(['0px', '0px']);
        expect(corners[2][0]).toBe('0px');
        expect(corners[2][1]).not.toBe('0px');
    });
});

describeBehaviors(spec, {
    list: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(page.getByRole('list')).toBeVisible();
        const items = page.getByRole('listitem');
        await expect(items).toHaveCount(2);
        await expect(items.nth(0)).toHaveText('Back');
        await expect(items.nth(1)).toHaveText('Continue');
    },
    'primary-default': async ({ page }) => {
        await mount(page, PRESETS.Default);
        const next = page.locator('ptrn-button').nth(1);
        await expect(next).toHaveAttribute('variant', 'primary');
        await expect(next).toHaveAttribute('size', 'medium');
    },
    variants: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(group(page)).toHaveAttribute('variant', 'default');

        await mount(page, PRESETS.Segmented);
        await expect(group(page)).toHaveAttribute('variant', 'segmented');
    },
    fill: async ({ page }) => {
        await page.setViewportSize({ width: 800, height: 600 });
        await mount(page, `<div style="width: 600px">${PRESETS.Fill}</div>`);
        const widths = await page
            .locator('ptrn-button')
            .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().width));
        expect(widths[0]).toBeGreaterThan(250);
        expect(Math.abs(widths[0] - widths[1])).toBeLessThan(1);
    },
    docked: async ({ page }) => {
        await mount(page, PRESETS.Docked);
        await expect(group(page)).toHaveCSS('position', 'fixed');
        const viewport = page.viewportSize()!;
        const box = (await group(page).boundingBox())!;
        expect(Math.round(box.y + box.height)).toBe(viewport.height);
    },
    clicks: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await page.evaluate(() => {
            (window as unknown as { clicked: string[] }).clicked = [];
            for (const button of document.querySelectorAll('ptrn-button'))
                button.addEventListener('click', () =>
                    (window as unknown as { clicked: string[] }).clicked.push(button.textContent!),
                );
        });
        await page.getByRole('button', { name: 'Continue' }).click();
        expect(await page.evaluate(() => (window as unknown as { clicked: string[] }).clicked)).toEqual(['Continue']);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-button-group').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
