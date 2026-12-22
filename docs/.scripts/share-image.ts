/**
 * $ npm run share-image --workspace ptrn-docs
 *
 * Draws assets/share.jpg, the picture a link to the site shows on LinkedIn, Slack, iMessage and the rest: the built
 * home page's hero in the dark theme, with the name and headline over the wall of components. Run it after `npm run
 * build:docs` when the hero changes, then commit the picture and rebuild.
 *
 * PLAYWRIGHT_CHROMIUM_EXECUTABLE picks the browser, as in playwright.config.ts.
 */
import path from 'path';

import { chromium } from '@playwright/test';
import { preview } from 'vite';

const output = path.resolve(__dirname, '../assets/share.jpg');

// Twice the 1200x630 the networks ask for, so it stays sharp on a dense screen.
const viewport = { width: 1200, height: 630 };
const deviceScaleFactor = 2;

/**
 * The cards of each column, left to right. The home page repeats its cards to fill any screen; the picture shows each
 * one once. The middle column's cards sit mostly under the headline.
 */
const DEAL = [
    ['banner', 'team', 'calendar'],
    ['buttons', 'progress', 'rating', 'field', 'chips'],
    ['contact', 'search', 'icons'],
    ['swatches', 'stepper', 'settings'],
    ['slider', 'type', 'profile', 'tags', 'segmented', 'pagination'],
];

/** How much lower each column starts than the one to its left, so the tilted sheet still fills the picture. */
const COLUMN_STEP = 87;

/** Leaves only the paper, the name, the headline and the eyebrow, all larger: a preview is often a few inches wide. */
const CSS = `
html, body { overflow: hidden !important; scrollbar-gutter: auto !important; }
body * { visibility: hidden; }
[data-hero], [data-hero] * { visibility: visible; }
[data-hero-copy] > :not([data-hero-title], [data-hero-eyebrow]), [data-hero-motion], [data-hero-scroll] {
    display: none !important;
}
[data-hero] {
    position: fixed; inset: 0; z-index: 99999;
    min-height: 0; margin: 0; padding: 0;
    background: var(--theme-body-background-color);
}
[data-hero-plane] { --plane-scale: 0.86; align-items: center; gap: 36px; }
[data-hero-column] { display: flex; flex-direction: column; gap: 40px; margin: 0; }
/* The button row is the picture's one set of buttons. */
[data-hero-card='team'] [data-ptrn='button'], [data-hero-card='field'] [data-ptrn='button'] { display: none; }
[data-hero-veil] { background: color-mix(in srgb, var(--theme-body-background-color) 12%, transparent); }
[data-hero-veil]::after { background: none; }
[data-hero-copy] { max-width: none; }
[data-hero-copy]::before { inset: -26% -13%; }
[data-hero-copy]::after {
    content: 'ptrn'; order: -1; margin-bottom: -16px;
    color: var(--theme-body-text-color);
    font: 800 112px / 1 var(--usa-font-family-heading);
    letter-spacing: -0.045em;
}
[data-hero-title] { font-size: 112px; }
[data-hero-eyebrow] { order: 1; margin: 48px 0 0; font-size: 21px; }
`;

async function shareImage() {
    const server = await preview({ root: path.resolve(__dirname, '..'), preview: { port: 8056, host: '127.0.0.1' } });
    const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
    try {
        // Reduced motion holds the drifting paper still, so every run draws the same picture.
        const page = await browser.newPage({ viewport, deviceScaleFactor, reducedMotion: 'reduce' });
        await page.goto(`${server.resolvedUrls!.local[0]}?theme=default-dark`);
        // The backdrop turns inert once React has hydrated the page.
        await page.locator('[data-hero-backdrop][inert]').waitFor({ state: 'attached' });
        await page.addStyleTag({ content: CSS });
        await page.evaluate(
            ({ deal, step }) => {
                const plane = document.querySelector('[data-hero-plane]')!;
                const columns = deal.map((keys, index) => {
                    const column = document.createElement('div');
                    column.dataset.heroColumn = '';
                    column.style.translate = `0 ${(index - (deal.length - 1) / 2) * step}px`;
                    column.append(...keys.map((key) => plane.querySelector(`[data-hero-card='${key}']`)!));
                    return column;
                });
                plane.replaceChildren(...columns);
            },
            { deal: DEAL, step: COLUMN_STEP },
        );
        await page.evaluate(() => document.fonts.ready);
        await page
            .locator('[data-hero]')
            .screenshot({ path: output, type: 'jpeg', quality: 85, animations: 'disabled' });
        console.log(`Wrote ${output}`);
    } finally {
        await browser.close();
        await server.close();
    }
}

shareImage().catch((error) => {
    console.error(error);
    process.exit(1);
});
