import { marked } from 'marked';
import { ComponentProps, ElementType, ReactNode } from 'react';
import { EXTERNAL_LINK_PROPS, isExternalLink } from 'utils/externalLink';
import { LINKS } from 'utils/links';

/**
 * Code, links and URLs already in the text, where a known word must not become a link: inside backticks the markdown
 * would show as text (`[aria-label](https://...)`), and inside a link or URL it would break it.
 */
const PROTECTED = /(```[\s\S]*?```|`[^`\n]*`|\[[^\]]*\]\([^)]*\)|<[^>]+>|https?:\/\/[^\s)]+)/;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// One pass over every known word, longest first, so a link already made is never linked again inside.
const WORDS = Object.keys(LINKS).sort((a, b) => b.length - a.length);
const LINK_WORDS = new RegExp(`(?<![\\w-])(${WORDS.map(escapeRegExp).join('|')})(?![\\w-])`, 'g');

/** Links every known word (components, hooks, types, common attributes) outside code, links and URLs. */
function addLinks(source: string): string {
    return source
        .split(PROTECTED)
        .map((part, index) => (index % 2 ? part : part.replace(LINK_WORDS, (word) => `[${word}](${LINKS[word]})`)))
        .join('');
}

/** The name in running text: not a package (`@ptrn/react`), a path or part of a longer word. */
const NAME = /(?<![\w@/.-])ptrn(?![\w/-])/g;

/** Sets every "ptrn" outside code, links and URLs as the inline wordmark, as `<Ptrn />` does in JSX. */
function markName(source: string): string {
    return source
        .split(PROTECTED)
        .map((part, index) => (index % 2 ? part : part.replace(NAME, '<span data-ptrn-wordmark>ptrn</span>')))
        .join('');
}

export type WrapHtmlProps<As extends ElementType> = {
    as?: As;
    children?: string;
};

/**
 * Adds links to a string returning ReactNode. Markdown and HTML is supported, rendered as USWDS prose.
 *
 * @param {WrapHtmlProps} props
 * @returns {ReactNode}
 */
export function Markup<As extends ElementType>({
    children,
    as: As = 'div',
    ...otherProps
}: ComponentProps<As> & WrapHtmlProps<As>): ReactNode {
    if (!children) return children;

    const sourceWithLinks = markName(addLinks(children));

    marked.use({
        async: false,
        renderer: {
            link({ href, text }) {
                const external = isExternalLink(href)
                    ? ` target="${EXTERNAL_LINK_PROPS.target}" rel="${EXTERNAL_LINK_PROPS.rel}"`
                    : '';
                return `<a href="${href}"${external}>${text}</a>`;
            },
        },
    });

    return <As dangerouslySetInnerHTML={{ __html: marked(sourceWithLinks) as string }} data-prose {...otherProps} />;
}
