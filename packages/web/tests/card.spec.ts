import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { spec } from '../../react/src/components/Card/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const CONTENT = '<h3 id="card-title">Project report</h3><p>The latest numbers are ready for your review.</p>';

const MEDIA =
    '<img slot="media" alt="" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 9%22/%3E">';
const FULL = (attrs = '') =>
    `<ptrn-card variant="outlined"${attrs} style="width: 600px"><h3 slot="heading">Card with media</h3>${MEDIA}<p>Body text.</p><ptrn-button slot="footer">Visit Florida Keys</ptrn-button></ptrn-card>`;

// Mirror the presets in the React component's example file.
const PRESETS = {
    Default: '<ptrn-card variant="outlined"><h3 slot="heading">Card</h3><p>Body text.</p></ptrn-card>',
    Media: FULL(),
    'Media inset': FULL(' media-edge="inset"'),
    'Media exdent': FULL(' media-edge="exdent"'),
    'Header first': FULL(' header-first'),
    Flag: FULL(' layout="flag"'),
    'Flag, media right': FULL(' layout="flag" media-right media-edge="inset"'),
    'Plain surface': `<ptrn-card>${CONTENT}</ptrn-card>`,
};

/** The data-card-* parts the card renders, in order. */
const parts = (page: import('@playwright/test').Page) =>
    page
        .locator('ptrn-card')
        .evaluate((el) =>
            [...(el.shadowRoot!.querySelector('[data-structured]')?.children ?? [])].map((part) =>
                [...part.attributes].map((a) => a.name).find((name) => name.startsWith('data-card-')),
            ),
        );

const card = (page: import('@playwright/test').Page) => page.locator('ptrn-card');

test.describe('ptrn-card', () => {
    test('a page style on the element wins over its own', async ({ page }) => {
        await mount(page, `<style>ptrn-card { border-radius: 0; }</style><ptrn-card>${CONTENT}</ptrn-card>`);
        await expect(card(page)).toHaveCSS('border-radius', '0px');
    });

    test('draws a shadow when elevated and a border when outlined', async ({ page }) => {
        await mount(page, `<ptrn-card>${CONTENT}</ptrn-card>`);
        await expect(card(page)).not.toHaveCSS('box-shadow', 'none');
        await expect(card(page)).toHaveCSS('border-top-width', '0px');

        await mount(page, `<ptrn-card variant="outlined">${CONTENT}</ptrn-card>`);
        await expect(card(page)).toHaveCSS('box-shadow', 'none');
        await expect(card(page)).toHaveCSS('border-top-width', '1px');
    });
});

describeBehaviors(spec, {
    'renders-children': async ({ page }) => {
        await mount(page, `<ptrn-card>${CONTENT}</ptrn-card>`);
        await expect(card(page).getByText('Project report')).toBeVisible();
        await expect(card(page).getByText('The latest numbers are ready for your review.')).toBeVisible();
    },
    variants: async ({ page }) => {
        await mount(page, '<ptrn-card>Content</ptrn-card>');
        await expect(card(page)).toHaveAttribute('variant', 'elevated');

        await mount(page, '<ptrn-card variant="outlined">Content</ptrn-card>');
        await expect(card(page)).toHaveAttribute('variant', 'outlined');
    },
    'passes-attributes': async ({ page }) => {
        await mount(
            page,
            `<ptrn-card aria-labelledby="card-title" data-testid="card" role="region" style="width: 400px">${CONTENT}</ptrn-card>`,
        );
        const region = page.getByRole('region', { name: 'Project report' });
        await expect(region).toHaveAttribute('data-testid', 'card');
        expect(await region.evaluate((el) => el.tagName)).toBe('PTRN-CARD');
        expect((await region.boundingBox())!.width).toBe(400);
    },
    'inner-ref': async ({ page }) => {
        // The element is the card: a reference to it is the box with the card's surface.
        await mount(page, '<ptrn-card>Content</ptrn-card>');
        const box = await card(page).evaluate((el) => {
            const style = getComputedStyle(el);
            return { radius: style.borderRadius, display: style.display, overflow: style.overflow };
        });
        expect(box).toEqual({ radius: '8px', display: 'block', overflow: 'hidden' });
    },
    'plain-surface': async ({ page }) => {
        await mount(page, `<ptrn-card>${CONTENT}</ptrn-card>`);
        expect(await parts(page)).toEqual([]);
        await expect(card(page).getByText('Project report')).toBeVisible();
    },
    parts: async ({ page }) => {
        await mount(page, FULL());
        expect(await parts(page)).toEqual([
            'data-card-header',
            'data-card-media',
            'data-card-body',
            'data-card-footer',
        ]);
        // The media shows first, above the header.
        const media = (await page.locator('img[slot="media"]').boundingBox())!;
        const heading = (await page.getByRole('heading', { name: 'Card with media' }).boundingBox())!;
        expect(media.y).toBeLessThan(heading.y);
    },
    'heading-level': async ({ page }) => {
        // The slotted heading is the heading, at whatever level the page writes.
        await mount(page, FULL().replace(/h3/g, 'h2'));
        await expect(page.getByRole('heading', { level: 2, name: 'Card with media' })).toBeVisible();
    },
    'media-edge': async ({ page }) => {
        const edge = () =>
            card(page).evaluate((el) =>
                el.shadowRoot!.querySelector('[data-card-media]')!.getAttribute('data-card-media'),
            );
        await mount(page, FULL());
        expect(await edge()).toBe('flush');

        await mount(page, FULL(' media-edge="inset"'));
        expect(await edge()).toBe('inset');
        const img = (await page.locator('img[slot="media"]').boundingBox())!;
        const box = (await card(page).boundingBox())!;
        expect(img.x - box.x).toBeGreaterThan(20);
    },
    'header-first': async ({ page }) => {
        await mount(page, FULL(' header-first'));
        await expect(card(page)).toHaveAttribute('header-first');
        const media = (await page.locator('img[slot="media"]').boundingBox())!;
        const heading = (await page.getByRole('heading', { name: 'Card with media' }).boundingBox())!;
        expect(heading.y).toBeLessThan(media.y);
    },
    flag: async ({ page }) => {
        await page.setViewportSize({ width: 1000, height: 800 });
        await mount(page, FULL(' layout="flag"'));
        const media = (await page.locator('img[slot="media"]').boundingBox())!;
        const heading = (await page.getByRole('heading', { name: 'Card with media' }).boundingBox())!;
        expect(heading.x).toBeGreaterThan(media.x + media.width);

        await mount(page, FULL(' layout="flag" media-right'));
        await expect(card(page)).toHaveAttribute('media-right');
        const right = (await page.locator('img[slot="media"]').boundingBox())!;
        const headingLeft = (await page.getByRole('heading', { name: 'Card with media' }).boundingBox())!;
        expect(headingLeft.x).toBeLessThan(right.x);
    },
    'axe-clean': async ({ page }) => {
        await mount(page, `<ptrn-card aria-labelledby="card-title" role="region">${CONTENT}</ptrn-card>`);
        const results = await new AxeBuilder({ page }).include('ptrn-card').analyze();
        expect(results.violations).toEqual([]);
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const presetResults = await new AxeBuilder({ page }).include('ptrn-card').analyze();
            expect(presetResults.violations).toEqual([]);
        }
    },
});
