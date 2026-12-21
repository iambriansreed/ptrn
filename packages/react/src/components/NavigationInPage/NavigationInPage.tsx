import './navigation-in-page.scss';
import { MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useId } from '-/hooks/useId';
import { CommonProps, HeadingLevel } from '-/types/common';
import { cssWithVars } from '-/utils/cwv';

/** One section in a NavigationInPage. */
export type NavigationInPageItem = {
    /** The link text, usually the heading's text. */
    label: string;
    /** The section's fragment, such as `#eligibility`. */
    href: string;
    /**
     * The heading level. Level 3 sections nest under the level 2 section before them.
     *
     * @default 2
     */
    level?: 2 | 3;
};

export type NavigationInPageProps = CommonProps<'id' | 'owner'> & {
    /**
     * The sections to list. Leave it out (or empty) to read the headings from the page instead (see `contentSelector`
     * and `headingSelector`); give it when the page renders on the server or the headings are not in the DOM yet.
     *
     * @type Array<NavigationInPageItem>
     */
    items?: NavigationInPageItem[];
    /**
     * The element to read headings from, when `items` is not given. Headings inside the navigation itself are skipped.
     *
     * @default main
     */
    contentSelector?: string;
    /**
     * Which headings become sections. `h3` nests under the `h2` before it; keep `h1` out.
     *
     * @default h2, h3
     */
    headingSelector?: string;
    /**
     * The heading above the list. It also names the navigation landmark.
     *
     * @default On this page
     */
    title?: string;
    /**
     * The level of the title heading, as a number like every other component's headingLevel. Pick the one that fits
     * the page's outline.
     *
     * @default 2
     */
    headingLevel?: HeadingLevel;
    /**
     * The level of the title heading as a tag name.
     *
     * @deprecated Use headingLevel, which takes a number as the other components do (`titleLevel="h3"` is
     *   `headingLevel={3}`).
     */
    titleLevel?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
    /**
     * The height in pixels of anything fixed above the content, such as a sticky header. Sections scroll to sit below
     * it and become current when they pass it, and a sticky navigation sticks below it.
     *
     * @default 0
     */
    scrollOffset?: number;
    /**
     * Keeps the navigation in view while the page scrolls. Put it in a column beside the content for this to work.
     *
     * @default true
     */
    sticky?: boolean;
    /**
     * Whether choosing a section writes its `#id` into the address, so the link can be shared and Back works as on any
     * page. Left unset, the address is updated unless its hash is a route (it starts with `#/`, as in a hash-routed app),
     * where writing the section's id would throw the route away.
     */
    updateHash?: boolean;
};

type Section = Required<NavigationInPageItem>;
type Group = Section & {
    /** The sections listed under this group. */
    children: Section[];
};

const slugify = (text: string) =>
    text
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s+/g, '-') || 'section';

/** The scrolling element that holds `node`: the nearest scrollable ancestor, or the page. */
function scrollParent(node: Element | null): HTMLElement | null {
    for (let el = node?.parentElement; el && el !== document.body; el = el.parentElement) {
        const { overflowY } = getComputedStyle(el);
        if (/(auto|scroll|overlay)/.test(overflowY) && el.scrollHeight > el.clientHeight) return el;
    }
    return null;
}

function targetOf(href: string) {
    const id = href.startsWith('#') ? decodeURIComponent(href.slice(1)) : '';
    return id ? document.getElementById(id) : null;
}

/** Reads the headings under `contentSelector` and gives each one an id if it has none. */
function readHeadings(contentSelector: string, headingSelector: string): Section[] {
    const root = document.querySelector(contentSelector);
    if (!root) return [];
    const taken = new Set<string>();
    return [...root.querySelectorAll<HTMLElement>(headingSelector)]
        .filter((heading) => !heading.closest('[data-ptrn="navigation-in-page"]') && heading.textContent?.trim())
        .map((heading) => {
            if (!heading.id) {
                const base = slugify(heading.textContent || '');
                let id = base;
                for (let n = 2; taken.has(id) || document.getElementById(id); n++) id = `${base}-${n}`;
                heading.id = id;
            }
            taken.add(heading.id);
            return {
                label: heading.textContent!.trim(),
                href: `#${heading.id}`,
                level: heading.tagName === 'H3' ? 3 : 2,
            } as Section;
        });
}

/** Level 3 sections nest under the level 2 section before them. */
function group(sections: Section[]): Group[] {
    const groups: Group[] = [];
    for (const section of sections) {
        const parent = groups[groups.length - 1];
        if (section.level === 3 && parent) parent.children.push(section);
        else groups.push({ ...section, children: [] });
    }
    return groups;
}

/**
 * The "On this page" list for a long page: a link to each section heading that stays in view as the reader scrolls and
 * marks the section they are reading.
 *
 * It reads the `h2` and `h3` headings from `main` by default, giving any heading without an id one made from its text.
 * Use it on pages with three or more sections, in a column beside the content. For moving between pages, use
 * NavigationSide.
 *
 * @example
 *     import { NavigationInPage } from '@ptrn/react/NavigationInPage';
 *
 *     <div style={{ display: 'flex', gap: 32 }}>
 *         <div style={{ flex: 1 }}>
 *             <h2 id="eligibility">Eligibility</h2>
 *             <p>…</p>
 *             <h2 id="how-to-apply">How to apply</h2>
 *             <p>…</p>
 *         </div>
 *         <div style={{ width: 240 }}>
 *             <NavigationInPage
 *                 items={[
 *                     { label: 'Eligibility', href: '#eligibility' },
 *                     { label: 'How to apply', href: '#how-to-apply' },
 *                 ]}
 *             />
 *         </div>
 *     </div>;
 *
 * @uswds In-page navigation
 * @name NavigationInPage
 * @phase Stable
 */
export function NavigationInPage({
    items: itemsProp,
    contentSelector = 'main',
    headingSelector = 'h2, h3',
    title = 'On this page',
    headingLevel,
    titleLevel = 'h2',
    scrollOffset = 0,
    sticky = true,
    updateHash,
    id: idProp,
    owner,
}: NavigationInPageProps) {
    const id = useId(idProp);
    const [scanned, setScanned] = useState<Section[]>([]);
    const [activeHref, setActiveHref] = useState<string | null>(null);
    const lockUntil = useRef(0);

    useEffect(() => {
        if (!itemsProp?.length) setScanned(readHeadings(contentSelector, headingSelector));
    }, [itemsProp, contentSelector, headingSelector]);

    const sections: Section[] = useMemo(
        () => (itemsProp?.length ? itemsProp.map((item) => ({ level: 2, ...item }) as Section) : scanned),
        [itemsProp, scanned],
    );

    // The current section is the last one whose heading has passed the line `scrollOffset` below the top of its
    // scrolling area, or the last section once that area is scrolled to the end.
    const track = useCallback(() => {
        if (Date.now() < lockUntil.current) return;
        const targets = sections.map((section) => targetOf(section.href));
        const first = targets.find(Boolean) ?? null;
        if (!first) return;
        const scroller = scrollParent(first);
        const top = (scroller ? scroller.getBoundingClientRect().top : 0) + scrollOffset + 8;
        const atEnd = scroller
            ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
            : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

        let current = sections[0]?.href ?? null;
        targets.forEach((target, index) => {
            if (target && target.getBoundingClientRect().top <= top) current = sections[index].href;
        });
        if (atEnd && (scroller ? scroller.scrollTop : window.scrollY) > 0) {
            current = sections[sections.length - 1].href;
        }
        setActiveHref(current);
    }, [sections, scrollOffset]);

    useEffect(() => {
        if (!sections.length) return;
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(track);
        };
        track();
        // Capture catches the scroll of any container, not only the page.
        document.addEventListener('scroll', onScroll, { capture: true, passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener('scroll', onScroll, { capture: true });
            window.removeEventListener('resize', onScroll);
        };
    }, [sections, track]);

    const onClick = (section: Section) => (event: MouseEvent<HTMLAnchorElement>) => {
        const target = targetOf(section.href);
        if (!target) return;
        event.preventDefault();
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (scrollOffset) target.style.scrollMarginTop = `${scrollOffset}px`;
        target.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        if (updateHash ?? !window.location.hash.startsWith('#/')) {
            window.history.replaceState(window.history.state, '', section.href);
        }
        // Mark the chosen section now, and hold it there while the smooth scroll passes the ones before it.
        setActiveHref(section.href);
        lockUntil.current = Date.now() + (reduce ? 0 : 800);
        // A keyboard press moves focus to the section, so the next Tab continues from there.
        if (event.detail === 0) {
            if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        }
    };

    if (!sections.length) return null;

    const Title = headingLevel ? (`h${headingLevel}` as const) : titleLevel;
    const titleId = `${id}-title`;

    const link = (section: Section) => (
        <a
            aria-current={activeHref === section.href ? 'location' : undefined}
            // Opts out of the global link styles, which would repaint every section in the link color.
            data-no-link
            href={section.href}
            onClick={onClick(section)}
        >
            {section.label}
        </a>
    );

    return (
        <nav
            aria-labelledby={titleId}
            data-ptrn="navigation-in-page"
            data-ptrn-owner={owner || undefined}
            data-sticky={sticky || undefined}
            id={id}
            style={scrollOffset ? cssWithVars({ '--navigation-in-page-offset': `${scrollOffset}px` }) : undefined}
        >
            <Title data-title id={titleId}>
                {title}
            </Title>
            <ul>
                {group(sections).map((section) => (
                    <li key={section.href}>
                        {link(section)}
                        {section.children.length > 0 && (
                            <ul>
                                {section.children.map((child) => (
                                    <li key={child.href}>{link(child)}</li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
}
