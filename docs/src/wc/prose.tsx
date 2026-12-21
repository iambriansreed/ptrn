import '@ptrn/web/Prose';
import { ProseProps } from '@ptrn/react/Prose';
import { ComponentType, createElement, Fragment, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnProse = 'ptrn-prose' as unknown as ComponentType<any>;

type Props = Partial<ProseProps> & { children?: ReactNode };

/** `as="article"` becomes `role="article"`: the element is always `ptrn-prose`. */
const role = (as: Props['as']) =>
    as === 'article' || as === 'section' ? (as === 'article' ? 'article' : 'region') : undefined;

/** The React demo state as the element: the children are its light DOM, where the prose rules reach them. */
function ProseWc({ as, children }: Props) {
    return <PtrnProse role={role(as)}>{children}</PtrnProse>;
}

/** The markup a Web Component user writes for the current demo state. */
function proseToHtml({ as, children }: Props) {
    const inner = renderToStaticMarkup(createElement(Fragment, null, children))
        .replace(/></g, '>\n<')
        .trim();
    const roleAttribute = role(as) ? ` role="${role(as)}"` : '';
    return `<ptrn-prose${roleAttribute}>\n${inner}\n</ptrn-prose>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-prose role="article">
    <h2>Who can apply</h2>
    <p>Anyone who lives in the state and is 18 or older.</p>
    <ul>
        <li>Bring a photo ID.</li>
        <li>Bring proof of address.</li>
    </ul>
</ptrn-prose>`;

export const proseWc: WebComponentDemo = {
    tag: 'ptrn-prose',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page. `ptrn-prose` has no shadow root, so the content stays in the page and only its direct children are styled. On a page that loads `@ptrn/styles/prose.css`, `data-prose` on any element does the same with no script.',
    Wrapper: ProseWc,
    toHtml: (props) => proseToHtml(props as Props),
};
