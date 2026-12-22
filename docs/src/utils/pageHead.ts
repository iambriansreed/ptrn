import { plainText } from './markdownText';
import { ComponentMeta } from 'src/meta';
import { RouteLink } from 'src/types';

/**
 * What a page says about itself in a browser tab, a search result and a link preview. The prerender
 * (.scripts/prerender.ts) writes these tags into each page's HTML, because link previews never run the app;
 * `updateHead` keeps them right as the reader moves between pages.
 */

/** Search engines cut a description off around here. */
const DESCRIPTION_LENGTH = 160;

const COMPONENT_SUFFIX = 'Live examples, props and accessibility notes.';

type HeadRoute = Pick<RouteLink, 'description' | 'headTitle' | 'path' | 'title'>;

export function headTitle(route?: HeadRoute): string {
    const title = route?.headTitle || route?.title;
    if (!title) return 'ptrn';
    return route?.path === '/' ? title : `${title} | ptrn`;
}

/** GitHub Pages serves a page from its folder and redirects /tokens to /tokens/, so the slash is the real address. */
export const canonicalPath = (path: string) => (path.endsWith('/') ? path : `${path}/`);

/** The opening of a component's own description, in whole sentences where they fit, and what else its page holds. */
export function componentDescription(component: Pick<ComponentMeta, 'description' | 'name'>): string {
    const text = plainText((component.description || '').split('\n\n')[0]);
    let summary = '';
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
        const next = summary ? `${summary} ${sentence}` : sentence;
        if (next.length > DESCRIPTION_LENGTH) break;
        summary = next;
    }
    // A first sentence too long on its own is cut at a word.
    if (!summary) summary = `${text.slice(0, DESCRIPTION_LENGTH - 1).replace(/[\s,;:]+\S*$/, '')}…`;
    const full = `${summary} ${COMPONENT_SUFFIX}`;
    return full.length <= DESCRIPTION_LENGTH ? full : summary;
}

/** Points the document's head at `route` after a client-side navigation. */
export function updateHead(route?: HeadRoute) {
    const title = headTitle(route);
    document.title = title;

    const set = (selector: string, attribute: string, value?: string) => {
        if (value) document.head.querySelector(selector)?.setAttribute(attribute, value);
    };
    set('meta[property="og:title"]', 'content', title);
    set('meta[name="description"]', 'content', route?.description);
    set('meta[property="og:description"]', 'content', route?.description);

    // The prerender wrote the site's own origin into the canonical link; only the path changes from page to page.
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical || !route?.path || route.path === '*') return;
    const url = new URL(canonicalPath(route.path), canonical.href).href;
    canonical.href = url;
    set('meta[property="og:url"]', 'content', url);
}
