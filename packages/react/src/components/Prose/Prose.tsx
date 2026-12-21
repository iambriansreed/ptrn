import './prose.scss';
import { ReactNode } from 'react';
import { ElementProps, SetRef } from '-/types/common';

export type ProseProps = {
    /**
     * The long-form content: headings, paragraphs, lists, quotes, tables. Often HTML from a CMS or Markdown.
     *
     * @required
     */
    children: ReactNode;
    /**
     * The element to render. Use `article` for a standalone piece, `section` for a part of the page.
     *
     * @default div
     */
    as?: 'article' | 'div' | 'section';
    /** A ref to the element. */
    innerRef?: SetRef<HTMLElement>;
};

/**
 * Gives plain HTML the USWDS type scale, spacing and reading measure: headings, paragraphs, lists, quotes, rules and
 * tables. Wrap the body of an article, a policy or a help page in it, or the HTML a CMS or Markdown renderer hands
 * you.
 *
 * Only its direct children are styled, as USWDS's usa-prose does, so ptrn components placed inside keep their own look.
 * Without React, put `data-prose` on the element and load `@ptrn/styles/prose.css`.
 *
 * @example
 *     import { Prose } from '@ptrn/react/Prose';
 *
 *     <Prose as="article">
 *         <h2>Who can apply</h2>
 *         <p>Anyone who lives in the state and is 18 or older.</p>
 *         <ul>
 *             <li>Bring a photo ID.</li>
 *             <li>Bring proof of address.</li>
 *         </ul>
 *     </Prose>;
 *
 * @uswds Prose
 * @name Prose
 * @phase Utility
 */
export function Prose({ children, as: As = 'div', innerRef, ...props }: ElementProps<ProseProps, 'div'>) {
    return (
        <As {...props} data-prose="" data-ptrn="prose" ref={innerRef}>
            {children}
        </As>
    );
}
