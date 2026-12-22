import { test, expect } from '@playwright/test';

import { webComponents } from '../src/wc/names';
import { components, gotoUrl } from './utils';

/**
 * The React props and the Web Component attributes, events, slots and parts never run past their column, at a desktop
 * width (the docs column is 624px beside the page's contents list), a small laptop's or a phone's. A long prop name,
 * type, default or control has to wrap or move, not hide off the edge.
 */
for (const width of [1440, 1024, 390]) {
    test.describe(`at ${width}px`, () => {
        test.use({ viewport: { width, height: 900 } });

        for (const component of components) {
            const frameworks = webComponents.includes(component.name) ? ['react', 'web-component'] : ['react'];

            for (const framework of frameworks) {
                test(`${component.name} (${framework}) props fit their column`, async ({ page }) => {
                    await gotoUrl(page, `/components/${component.slug}?framework=${framework}`);

                    const lists = page.locator('[data-prop-list]');
                    if (framework === 'web-component') await expect(lists.first()).toBeVisible();

                    const overflowing = await lists.evaluateAll((elements) =>
                        elements.flatMap((list) => {
                            const edge = list.getBoundingClientRect().right;
                            return [...list.querySelectorAll('*')]
                                .filter((el) => !el.closest('[data-touch-target]') && el.checkVisibility())
                                .filter((el) => el.getBoundingClientRect().right > edge + 1)
                                .map((el) => `${el.closest('[data-prop]')?.getAttribute('data-prop')}: ${el.tagName}`);
                        }),
                    );

                    expect(overflowing, 'props wider than their column').toEqual([]);
                });
            }
        }
    });
}
