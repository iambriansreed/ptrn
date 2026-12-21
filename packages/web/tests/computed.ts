import type { Locator, Page } from '@playwright/test';

/**
 * The computed color a design token resolves to on the page, such as `rgb(0, 94, 162)`, to compare with the computed
 * style of an element that should use it. Read in the page so a theme change is picked up.
 */
export function tokenColor(page: Page, token: `--${string}`) {
    return page.evaluate((name) => {
        const probe = document.createElement('div');
        probe.style.color = `var(${name})`;
        document.body.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
    }, token);
}

/** The computed length a design token resolves to on the page, such as `16px`. */
export function tokenLength(page: Page, token: `--${string}`) {
    return page.evaluate((name) => {
        const probe = document.createElement('div');
        probe.style.width = `var(${name})`;
        probe.style.position = 'absolute';
        document.body.append(probe);
        const width = getComputedStyle(probe).width;
        probe.remove();
        return width;
    }, token);
}

/**
 * How an element lays out its text: whether any of it is clipped or cut short with an ellipsis, how many lines it
 * takes, and whether it sits wholly inside its closest ancestor matching `container`, which could hide what overflows.
 */
export function textLayout(locator: Locator, container: string) {
    return locator.evaluate((element, selector) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        const outer = element.parentElement!.closest(selector)!.getBoundingClientRect();
        const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
        return {
            clipped: element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight,
            ellipsis: style.textOverflow === 'ellipsis' && style.whiteSpace === 'nowrap',
            lines: Math.round(box.height / lineHeight),
            inside:
                box.top >= outer.top &&
                box.bottom <= outer.bottom &&
                box.left >= outer.left &&
                box.right <= outer.right,
        };
    }, container);
}
