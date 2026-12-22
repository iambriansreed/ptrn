import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/** Rows drawn past each edge of the visible ones, so scrolling and arrow keys reach rows that are already there. */
const OVERSCAN = 8;

/**
 * The row height until a row has been measured, and where nothing can be measured (jsdom has no layout): the default
 * `--list-item-height`, 40px.
 */
const FALLBACK_ROW_HEIGHT = 40;

/** The scroll position nearest `scrollTop` that shows a row at `top`, as scrollIntoView's `block: 'nearest'`. */
function nearest(top: number, height: number, scrollTop: number, viewport: number) {
    if (top < scrollTop) return top;
    if (top + height > scrollTop + viewport) return Math.max(0, top + height - viewport);
    return scrollTop;
}

export type VirtualRows = {
    /** The first row to render. */
    start: number;
    /** One past the last row to render. */
    end: number;
    /** The space the rows above `start` would take: a top margin on the first rendered row. */
    before: number;
    /** The space the rows from `end` on would take: a bottom margin on the last rendered row. */
    after: number;
    /** The scrolling element: the list. */
    listRef: (element: HTMLElement | null) => void;
};

/**
 * Renders only the rows of a long list of same-height rows that are in view, plus a few each side, with margins
 * standing in for the rest so the list scrolls as if every row were there.
 *
 * The active row is always rendered: when it moves out of the rendered rows (type-ahead, or opening on a country far
 * down), the list scrolls to it before the browser paints, so `aria-activedescendant` never names a missing element.
 *
 * @param count - The number of rows.
 * @param activeIndex - The active row, or -1 for none.
 * @param visibleRows - How many rows the list shows before it scrolls, used until the list has a height.
 */
export function useVirtualRows(count: number, activeIndex: number, visibleRows: number): VirtualRows {
    const [list, setList] = useState<HTMLElement | null>(null);
    const [scrollTop, setScrollTop] = useState(0);
    const rowHeight = useRef(FALLBACK_ROW_HEIGHT);
    const [, remeasured] = useState(0);
    /** Whether the list has been laid out since it mounted. */
    const shown = useRef(false);
    /** A scroll position this hook chose, for the list to take once the rows rendered for it make it reachable. */
    const wanted = useRef<number | null>(null);

    const listRef = useCallback((element: HTMLElement | null) => setList(element), []);

    /** Scrolls the list to `next` and renders the rows there. */
    const scrollTo = (next: number) => {
        wanted.current = next;
        setScrollTop(next);
    };

    // A list that mounts again (the menu reopened) starts where the rendered rows are.
    useLayoutEffect(() => {
        if (list) wanted.current = scrollTop;
        // Only for a new list element; after that the list's own scrolling sets scrollTop.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [list]);

    useLayoutEffect(() => {
        if (!list) return undefined;
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => setScrollTop(list.scrollTop));
        };
        list.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            list.removeEventListener('scroll', onScroll);
        };
    }, [list]);

    const height = rowHeight.current;
    const viewport = list?.clientHeight || visibleRows * height;
    const firstVisible = Math.floor(scrollTop / height);
    const lastVisible = Math.ceil((scrollTop + viewport) / height);
    const start = Math.max(0, firstVisible - OVERSCAN);
    const end = Math.min(count, lastVisible + OVERSCAN);

    // Rows are the same height (ListItem truncates its label to one line), so one measured row sizes them all. The list
    // mounts hidden (useFloating keeps it display: none until it has a place), where nothing has a height and
    // scrollIntoView does nothing, so this looks after every render and puts the active row in view once the list shows.
    // It settles in one pass: the next render finds the height it just stored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useLayoutEffect(() => {
        const row = list?.firstElementChild as HTMLElement | null;
        const measured = row?.offsetHeight;
        if (!list || !measured) {
            shown.current = false;
            return;
        }
        if (shown.current && measured === rowHeight.current) return;
        shown.current = true;
        // A scroll position worked out with another height is kept on the same row.
        const scaled = (scrollTop / rowHeight.current) * measured;
        const next = activeIndex < 0 ? scaled : nearest(activeIndex * measured, measured, scaled, list.clientHeight);
        if (measured !== rowHeight.current) {
            rowHeight.current = measured;
            remeasured((n) => n + 1);
        }
        scrollTo(next);
    });

    // Bring the active row into the rendered rows. A row already rendered scrolls itself into view (the list's arrow
    // keys call scrollIntoView), so only a jump past the rendered rows is handled here.
    useLayoutEffect(() => {
        if (activeIndex < 0 || (activeIndex >= start && activeIndex < end)) return;
        scrollTo(nearest(activeIndex * height, height, scrollTop, viewport));
        // Only when the active row changes; scrolling moves the rendered rows with it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeIndex, list]);

    // Scroll the list where this hook chose, once the rows and margins rendered for that position let it get there (set
    // any earlier and the browser would stop it short at the old height).
    useLayoutEffect(() => {
        const target = wanted.current;
        if (!list || target === null || list.scrollHeight - list.clientHeight < target - 1) return;
        wanted.current = null;
        list.scrollTop = target;
    });

    return { start, end, before: start * height, after: (count - end) * height, listRef };
}
