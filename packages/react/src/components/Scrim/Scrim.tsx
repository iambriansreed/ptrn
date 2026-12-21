import './scrim.scss';
import { useEffect, useRef } from 'react';
import { CommonProps } from '-/types/common';

/**
 * Makes everything the scrim covers inert: the elements before it in its parent and, for a page scrim, every other
 * branch of the page up to the body. What comes after the scrim in its parent stays usable, so a message shown over the
 * scrim belongs there. Returns a function that undoes it.
 */
function makeCoveredInert(scrim: HTMLElement, contained: boolean) {
    const changed: HTMLElement[] = [];
    const block = (element: Element) => {
        if (!(element instanceof HTMLElement) || element.hasAttribute('inert')) return;
        element.setAttribute('inert', '');
        changed.push(element);
    };

    let node: HTMLElement = scrim;
    // The scrim's own parent: only what comes before the scrim, since a message after it shows over it.
    for (let sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) block(sibling);

    if (!contained) {
        for (let parent = node.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
            node = parent;
            for (const sibling of parent.parentElement?.children ?? []) {
                if (sibling !== node) block(sibling);
            }
        }
    }

    return () => changed.forEach((element) => element.removeAttribute('inert'));
}

export type ScrimProps = CommonProps<'owner'> & {
    /**
     * Whether the Scrim should be visible.
     *
     * @default true
     */
    visible?: boolean;
    /**
     * A function that is called when the Scrim is clicked.
     *
     * This will typically be used to close a modal or dropdown when the user clicks outside of it. Leave it out for a
     * scrim that blocks until work finishes.
     */
    onClick?: () => void;
    /** If the scrim should be contained within a parent element, or fixed to the viewport. */
    contained?: boolean;
    /**
     * Makes what the scrim covers inert while it shows, so neither focus nor a screen reader reaches it: the page, or
     * with contained the content before it in its container. Content after the Scrim in the same parent stays usable,
     * so put the message that explains the wait there. Leave it off when a Modal or Sheet already traps focus.
     *
     * @default false
     */
    blocking?: boolean;
};

/**
 * A temporary effect or overlay that can be applied to a user interface to make content less prominent or to draw
 * attention to a modal or sheet.
 *
 * @example
 *     import { Scrim } from '@ptrn/react/Scrim';
 *
 *     <div style={{ position: 'relative', height: 160 }}>
 *         <p>The form being sent sits under the scrim, out of reach.</p>
 *         <Scrim blocking contained />
 *         <p role="status" style={{ position: 'relative' }}>
 *             Sending your request
 *         </p>
 *     </div>;
 *
 * @name Scrim
 * @phase Utility
 */
export function Scrim({ visible = true, owner, contained, blocking = false, ...props }: ScrimProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!blocking || !visible || !ref.current) return;
        return makeCoveredInert(ref.current, !!contained);
    }, [blocking, visible, contained]);

    return (
        <div
            {...props}
            aria-hidden="true"
            data-contained={contained || undefined}
            data-hidden={!visible || undefined}
            data-ptrn="scrim"
            data-ptrn-owner={owner || undefined}
            ref={ref}
        />
    );
}
