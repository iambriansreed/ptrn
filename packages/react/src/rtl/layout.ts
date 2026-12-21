import { jest } from '@jest/globals';

/**
 * Jsdom lays nothing out, so no element has a client rect and tabbable (which focus-trap and Dialog find controls with)
 * counts nothing as visible: a trap then focuses its fallback. Gives every element a rect until the returned function
 * runs, for tests that check which control takes focus.
 */
export function withLayout() {
    const spy = jest.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    return () => spy.mockRestore();
}

/**
 * Jsdom lays nothing out, so every element measures 0 wide and no text ever overflows. Gives each `[data-truncated]`
 * element in the document a box `boxWidth` pixels wide holding text `charWidth` pixels per character, until the
 * returned function runs. A detached element measures 0 wide, as in a browser. Pass `boxWidth` as a function to change
 * the width later, as a resized window would, without changing the DOM.
 */
export function withTextLayout({
    boxWidth = 200,
    charWidth = 8,
}: { boxWidth?: number | (() => number); charWidth?: number } = {}) {
    const measured = (element: Element) => element.isConnected && element.hasAttribute('data-truncated');
    const width = typeof boxWidth === 'function' ? boxWidth : () => boxWidth;
    const client = jest.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
        return measured(this) ? width() : 0;
    });
    const scroll = jest.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
        return measured(this) ? (this.textContent?.length ?? 0) * charWidth : 0;
    });
    return () => {
        client.mockRestore();
        scroll.mockRestore();
    };
}
