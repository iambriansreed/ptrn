import { test, expect } from '@playwright/test';

import { components, gotoUrl } from './utils';

/**
 * The React props table and the Web Component attribute tables never scroll sideways, at a desktop width (the docs
 * column is 624px beside the page's contents list) or a small laptop's. They lay themselves out by their own width, so
 * a long prop name, type tag or default has to fit by moving cells, not by hiding the controls off the edge.
 */
for (const width of [1440, 1024]) {
    test.describe(`at ${width}px`, () => {
        test.use({ viewport: { width, height: 900 } });

        for (const component of components) {
            test(`${component.name} props tables fit their column`, async ({ page }) => {
                await gotoUrl(page, `/components/${component.slug}`);
                await page.waitForLoadState('networkidle');

                const overflowing = await page.evaluate(() =>
                    [...document.querySelectorAll('[data-type-props], [data-wc-api] [data-ptrn="table"]')]
                        .map((table) => table.querySelector('[data-scroll-container]'))
                        .filter((scroller): scroller is Element => !!scroller)
                        .filter((scroller) => scroller.scrollWidth > scroller.clientWidth + 1)
                        .map((scroller) => `${scroller.scrollWidth}px in ${scroller.clientWidth}px`),
                );

                expect(overflowing, 'props tables wider than their column').toEqual([]);
            });
        }
    });
}
