import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/Prose/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const ARTICLE = `<h2>Renew your permit online</h2>
<p>Most permits can be renewed online in about ten minutes. You need your permit number and a <a href="#payment">payment method</a>.</p>
<h3>Before you start</h3>
<ul><li>Check that your mailing address is current.</li><li>Have your permit number ready.</li></ul>
<blockquote><p>Renewing online took me less time than finding a parking spot.</p><cite>A resident</cite></blockquote>
<table><caption>Renewal fees</caption><thead><tr><th scope="col">Permit</th><th scope="col">Fee</th></tr></thead>
<tbody><tr><td>Residential parking</td><td>$25</td></tr></tbody></table>`;

/** Mirrors the presets in `packages/react/src/components/Prose/ProseExample.tsx`. */
const PRESETS = {
    Article: `<main><ptrn-prose role="article">${ARTICLE}</ptrn-prose></main>`,
};

describeBehaviors(spec, {
    'renders-children': async ({ page }) => {
        await mount(page, PRESETS.Article);
        const prose = page.locator('ptrn-prose');
        await expect(prose).toHaveAttribute('data-prose', '');
        await expect(prose.getByRole('heading', { name: 'Renew your permit online', level: 2 })).toBeVisible();
        // The prose sheet reaches the content: a direct-child heading gets the USWDS heading line height.
        const lineHeight = await prose
            .locator('h2')
            .evaluate((h2) => parseFloat(getComputedStyle(h2).lineHeight) / parseFloat(getComputedStyle(h2).fontSize));
        expect(lineHeight).toBeCloseTo(1.2, 1);
    },
    as: async ({ page }) => {
        // There is no `as`: the element is a block by default, and role="article" makes it a standalone piece.
        await mount(page, `<ptrn-prose><p>Text</p></ptrn-prose>`);
        expect(await page.locator('ptrn-prose').evaluate((element) => getComputedStyle(element).display)).toBe('block');
        await mount(page, PRESETS.Article);
        await expect(page.getByRole('article')).toBeVisible();
    },
    'passes-attributes': async ({ page }) => {
        await mount(page, `<ptrn-prose id="policy" class="narrow" aria-label="Policy"><p>Text</p></ptrn-prose>`);
        const prose = page.locator('ptrn-prose');
        await expect(prose).toHaveAttribute('id', 'policy');
        await expect(prose).toHaveAttribute('class', 'narrow');
        await expect(prose).toHaveAttribute('aria-label', 'Policy');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-prose').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
