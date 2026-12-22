import { fileURLToPath } from 'node:url';
import { expect, Locator, Page, test } from '@playwright/test';

import { gotoUrl } from '../utils';
import { shotName, themes } from './shots';

/**
 * Visual regression for what a main example does not show: every overlay component open, and a few props that change a
 * component's layout. React and the Web Component each get a shot, since each has its own stylesheet.
 *
 * Keep this list short. Every shot is a baseline per framework and theme to review when a shared style changes, so add
 * one for a state with layout of its own, not for every prop.
 */
type State = {
    slug: string;
    /** Names the shot: `<slug>-<state>-<framework>-<theme>.png`. */
    state: string;
    /** Props set on the main example, on top of its default ones. */
    props?: Record<string, unknown>;
    /** Opens the overlay. */
    open?: (render: Locator) => Promise<void>;
    /** What opens, when the state has something open. The shot covers it and `trigger`. */
    panel?: string;
    /** The part of the demo in the shot: all of it unless set. `null` leaves it out, for a panel that covers the page. */
    trigger?: string | null;
    /** Everything to show when that is more than the panel, such as a dialog with its scrim. */
    shown?: string;
};

const clickButton = (render: Locator) => render.getByRole('button').first().click();
const clickCombobox = (render: Locator) => render.getByRole('combobox').first().click();

const STATES: State[] = [
    { slug: 'combo-box', state: 'open', open: clickCombobox, panel: '[role="listbox"]' },
    { slug: 'date-picker', state: 'open', open: clickButton, panel: '[data-ptrn="calendar-popup"]' },
    {
        slug: 'dialog',
        state: 'open',
        open: clickButton,
        panel: '[data-dialog-box]',
        trigger: null,
        shown: '[data-ptrn="dialog"], [data-ptrn="scrim"]',
    },
    {
        slug: 'input-phone',
        state: 'open',
        props: { international: true },
        open: clickCombobox,
        panel: '[role="listbox"]',
    },
    { slug: 'menu-button', state: 'open', open: clickButton, panel: '[role="menu"]', trigger: 'button' },
    {
        slug: 'modal',
        state: 'open',
        open: clickButton,
        panel: '[data-dialog-box]',
        trigger: null,
        shown: '[data-ptrn="dialog"], [data-ptrn="scrim"]',
    },
    {
        slug: 'popover',
        state: 'open',
        open: clickButton,
        panel: '[data-ptrn="popover"]',
        trigger: 'button:has-text("top")',
    },
    { slug: 'select', state: 'open', open: clickCombobox, panel: '[role="listbox"]' },
    { slug: 'time-picker', state: 'open', open: clickCombobox, panel: '[role="dialog"]' },
    {
        slug: 'tooltip',
        state: 'open',
        open: (render) => render.getByRole('button').first().hover(),
        panel: '[data-ptrn="tooltip"]',
        trigger: 'button',
    },

    { slug: 'input', state: 'disabled', props: { disabled: true } },
    { slug: 'input', state: 'invalid', props: { invalid: true } },
    { slug: 'input-phone', state: 'country', props: { international: true } },
    {
        // Too much for one row, so the navigation moves to a row of its own.
        slug: 'navigation-top',
        state: 'crowded',
        trigger: 'header',
        props: {
            items: [
                'Benefits',
                'Health care',
                'Education',
                'Housing assistance',
                'Careers and employment',
                'Records',
            ].map((label) => ({ label, href: '#example' })),
            secondaryItems: ['Contact us', 'Sign in'].map((label) => ({ label, href: '#example' })),
        },
    },
];

const FRAMEWORKS = ['react', 'web-component'];
const SCREENSHOT_CSS = fileURLToPath(new URL('./states.css', import.meta.url));
/** Room around the shot for focus rings, shadows and some scrim. */
const MARGIN = 16;

// Tall enough for the tallest panel to open below its trigger.
test.use({ viewport: { width: 1280, height: 1200 } });

/** Sets props on the main example through the event the docs' own examples use (ComponentProvider.tsx). */
const setProps = (page: Page, props: Record<string, unknown>) =>
    page.evaluate((detail) => document.dispatchEvent(new CustomEvent('componentStateUpdateEvent', { detail })), props);

/**
 * Waits until the targets have stopped moving. A panel is placed after it renders and may slide in, and one still a
 * fraction of a pixel short of its place gives a shot of another size.
 */
async function settle(targets: Locator[]) {
    let last = '';
    let same = 0;
    await expect
        .poll(
            async () => {
                const boxes = JSON.stringify(await Promise.all(targets.map((target) => target.boundingBox())));
                same = boxes === last ? same + 1 : 0;
                last = boxes;
                return same;
            },
            { message: 'the demo stopped moving', intervals: [100] },
        )
        .toBeGreaterThanOrEqual(4);
}

/** The smallest whole-pixel box around the targets, plus the margin, inside the viewport. */
async function clipAround(page: Page, targets: Locator[]) {
    const boxes = await Promise.all(targets.map((target) => target.boundingBox()));
    const found = boxes.filter((box) => box !== null);
    const { width, height } = page.viewportSize()!;
    // Layout works in 1/64ths of a pixel, so a box meant for a whole pixel can be a hair off it either way.
    const floor = (value: number) => Math.floor(value + 0.05);
    const ceil = (value: number) => Math.ceil(value - 0.05);
    const left = Math.max(0, floor(Math.min(...found.map((box) => box.x))) - MARGIN);
    const top = Math.max(0, floor(Math.min(...found.map((box) => box.y))) - MARGIN);
    const right = Math.min(width, ceil(Math.max(...found.map((box) => box.x + box.width))) + MARGIN);
    const bottom = Math.min(height, ceil(Math.max(...found.map((box) => box.y + box.height))) + MARGIN);
    return { x: left, y: top, width: right - left, height: bottom - top };
}

for (const theme of themes) {
    test.describe(`theme: ${theme}`, () => {
        for (const { slug, state, props, open, panel, trigger, shown } of STATES) {
            for (const framework of FRAMEWORKS) {
                // Worked out here so a name that is too long stops the run before it starts.
                const name = shotName(slug, state, framework, theme);
                test(`${slug} ${state} (${framework}) looks the same`, async ({ page }) => {
                    // The calendar marks today; a fixed date keeps it from moving.
                    await page.clock.setFixedTime(new Date('2026-01-15T12:00:00'));
                    await gotoUrl(page, `/components/${slug}?theme=${theme}&framework=${framework}`);
                    await expect(page.locator('html'), 'the page applied the requested theme').toHaveAttribute(
                        'data-uswds-theme',
                        theme,
                    );
                    await page.evaluate(() => document.fonts.ready);

                    const render = page.locator('[data-main-example] [data-example-render]').first();
                    if (props) await setProps(page, props);
                    await settle([render]);

                    // Leave room for a panel on either side of the demo. And start the demo on a whole pixel: text
                    // renders differently at a fraction of one, so a change to the page above would reach these shots.
                    await render.evaluate((element) => {
                        window.scrollBy({ top: element.getBoundingClientRect().y - 500, behavior: 'instant' });
                        const { y } = element.getBoundingClientRect();
                        element.style.position = 'relative';
                        element.style.top = `${Math.ceil(y) - y}px`;
                    });

                    const targets: Locator[] = [];
                    if (trigger !== null) targets.push(trigger ? render.locator(trigger).first() : render);
                    const shownTargets = [...targets];

                    if (open && panel) {
                        await open(render);
                        const opened = page.locator(panel).filter({ visible: true }).first();
                        await expect(opened, 'the panel opened').toBeVisible();
                        targets.push(opened);
                        shownTargets.push(shown ? page.locator(shown) : opened);
                    }
                    for (const target of shownTargets) {
                        await target.evaluateAll((elements) =>
                            elements.forEach((element) => element.setAttribute('data-visual-target', '')),
                        );
                    }
                    await settle(targets);

                    await expect(page).toHaveScreenshot(name, {
                        clip: await clipAround(page, targets),
                        stylePath: SCREENSHOT_CSS,
                    });
                });
            }
        }
    });
}
