import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/Txt/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** Txt has no example file in React; these are its usage and the cases its suite renders. */
const PRESETS = {
    Default: '<ptrn-txt>Example text</ptrn-txt>',
    Paragraph: '<ptrn-txt as="p">Example content</ptrn-txt>',
    Heading: '<ptrn-txt as="h2" variant="heading-h2">Section</ptrn-txt>',
    Skeleton: '<ptrn-txt skeleton-lines="3"></ptrn-txt>',
};

const element = (page: Page) => page.locator('ptrn-txt [data-ptrn="txt"]');

test.describe('ptrn-txt', () => {
    test('shows the content once it arrives, in place of the skeleton', async ({ page }) => {
        await mount(page, PRESETS.Skeleton);
        await expect(page.getByRole('status', { name: 'Loading' })).toBeVisible();
        await page.locator('ptrn-txt').evaluate((host) => (host.textContent = 'Loaded'));
        await expect(page.getByText('Loaded')).toBeVisible();
        await expect(page.getByRole('status')).toHaveCount(0);
    });

    test('an element `as` cannot name renders a span', async ({ page }) => {
        await mount(page, '<ptrn-txt as="script">Text</ptrn-txt>');
        await expect(element(page)).toHaveJSProperty('tagName', 'SPAN');
    });

    test('lays out as the element it renders', async ({ page }) => {
        await mount(
            page,
            `<div style="width: 300px">Before ${PRESETS.Default} after<ptrn-txt as="p">Block</ptrn-txt></div>`,
        );
        await expect(page.locator('ptrn-txt').first()).toHaveCSS('display', 'contents');
        await expect(element(page).first()).toHaveCSS('display', 'inline');
        expect((await element(page).nth(1).boundingBox())!.width).toBe(300);
    });
});

describeBehaviors(spec, {
    'renders-text': async ({ page }) => {
        await mount(page, '<ptrn-txt>Example content</ptrn-txt>');
        await expect(element(page)).toHaveJSProperty('tagName', 'SPAN');
        await expect(element(page)).toBeVisible();
        await expect(page.locator('ptrn-txt')).toHaveText('Example content');
    },
    'renders-elements': async ({ page }) => {
        await mount(page, '<ptrn-txt as="h4"><code>&lt;ptrn-accordion&gt;</code></ptrn-txt>');
        // The code element is slotted into the heading, and names it.
        await expect(page.getByRole('heading', { level: 4, name: '<ptrn-accordion>' })).toBeVisible();
        await expect(page.locator('ptrn-txt > code')).toHaveText('<ptrn-accordion>');
        await expect(page.locator('ptrn-txt > code')).toBeVisible();

        await mount(page, '<ptrn-txt>Hello <b>ptrn</b></ptrn-txt>');
        await expect(page.locator('ptrn-txt')).toHaveText('Hello ptrn');
    },
    'as-element': async ({ page }) => {
        await mount(page, PRESETS.Heading);
        const heading = page.getByRole('heading', { level: 2, name: 'Section' });
        await expect(heading).toBeVisible();
        await expect(heading).toHaveAttribute('data-ptrn', 'txt');
    },
    'variant-font': async ({ page }) => {
        await mount(
            page,
            '<div style="font: 700 30px / 40px serif"><ptrn-txt variant="labels-small">Label</ptrn-txt></div>',
        );
        const font = await page.evaluate(() => {
            const probe = document.createElement('span');
            probe.style.font = '500 var(--usa-font-size-sans-3) / 20px var(--usa-font-family-ui)';
            document.body.append(probe);
            return getComputedStyle(probe).font;
        });
        await expect(element(page)).toHaveCSS('font', font);

        await mount(
            page,
            '<div style="font: 700 30px / 40px serif"><ptrn-txt variant="labels-small" inherit>Label</ptrn-txt></div>',
        );
        await expect(element(page)).toHaveCSS('font', '700 30px / 40px serif');
    },
    'skeleton-fallback': async ({ page }) => {
        await mount(page, '<ptrn-txt skeleton-lines="2"></ptrn-txt>');
        const status = page.getByRole('status', { name: 'Loading' });
        await expect(status).toHaveAttribute('data-ptrn', 'skeleton-text');
        await expect(status.locator('[data-line]')).toHaveCount(2);
        await expect(element(page)).toBeHidden();
    },
    empty: async ({ page }) => {
        await mount(page, '<div id="around"><ptrn-txt></ptrn-txt></div>');
        await expect(element(page)).toBeHidden();
        await expect(page.getByRole('status')).toHaveCount(0);
        expect((await page.locator('#around').boundingBox())!.height).toBe(0);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-txt').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
