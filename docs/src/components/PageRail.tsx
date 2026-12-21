import { RefObject, useEffect, useState } from 'react';
import { kebabCase } from 'src/utils/kebabCase';

type RailItem = { id: string; title: string };

// Headings that belong to a demo, not to the page (as in NavContents), and the per-prop headings under Variants, which
// would turn the list into an index of every prop.
const SKIP = '[data-code-editor], [data-example], [data-example-render], [data-option-render], [data-variants]';

function collect(article: HTMLElement): { items: RailItem[]; elements: HTMLElement[] } {
    const elements = Array.from(article.querySelectorAll<HTMLElement>('h2, h3')).filter(
        (element) => !element.closest(SKIP),
    );

    const items = elements.map((element) => {
        const title = element.title || element.textContent || '';
        if (!element.id) {
            const base = kebabCase(title);
            let id = base;
            for (let n = 2; document.getElementById(id); n += 1) id = `${base}-${n}`;
            element.id = id;
        }
        return { id: element.id, title };
    });

    return { items, elements };
}

/**
 * The "On this page" list in the right rail of a component page, on wide screens only (root.scss). It reads the
 * article's section headings, so it follows the React / Web Component tab without a list of its own, and marks the
 * section being read. The rail is also what makes the page's right edge: the text column ends where it begins.
 */
export function PageRail({ articleRef }: { articleRef: RefObject<HTMLElement | null> }) {
    const [items, setItems] = useState<RailItem[]>([]);
    const [active, setActive] = useState<string>();

    useEffect(() => {
        const article = articleRef.current;
        if (!article) return;

        let elements: HTMLElement[] = [];
        let frame = 0;

        const spy = () => {
            frame = 0;
            // The section being read is the last one whose heading has passed the top bar.
            const line = 120;
            let current = elements[0]?.id;
            for (const element of elements) {
                if (element.getBoundingClientRect().top > line) break;
                current = element.id;
            }
            // At the bottom of the page the last sections may never reach the line; the last one is the one in view.
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
                current = elements[elements.length - 1]?.id;
            }
            setActive(current);
        };

        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(spy);
        };

        const refresh = () => {
            const next = collect(article);
            elements = next.elements;
            setItems((previous) =>
                previous.length === next.items.length &&
                previous.every((item, i) => item.id === next.items[i].id && item.title === next.items[i].title)
                    ? previous
                    : next.items,
            );
            schedule();
        };

        refresh();

        // The tab, a late-loading section or an edited demo changes the article; only headings matter, and refresh
        // keeps the same list when they did not change.
        let pending = 0;
        const observer = new MutationObserver(() => {
            clearTimeout(pending);
            pending = window.setTimeout(refresh, 100);
        });
        observer.observe(article, { childList: true, subtree: true });

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);

        return () => {
            observer.disconnect();
            clearTimeout(pending);
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, [articleRef]);

    if (items.length < 2) return null;

    return (
        <aside data-page-rail>
            <nav aria-labelledby="page-rail-title">
                <div data-page-rail-title id="page-rail-title">
                    On this page
                </div>
                <ol>
                    {items.map((item) => (
                        <li key={item.id}>
                            <a aria-current={item.id === active ? 'location' : undefined} href={`#${item.id}`}>
                                {item.title}
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>
        </aside>
    );
}
