import './card-summary.scss';
import { ReactNode } from 'react';
import { useId } from '-/hooks/useId';
import { ElementProps, SetRef } from '-/types/common';

export type CardSummaryProps = {
    /**
     * The title of the summary, such as "Key information" or "What you need to know".
     *
     * @required
     */
    heading: string;
    /**
     * The heading level of the title. Pick the level that fits the page outline.
     *
     * @default 2
     */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /**
     * The summary itself: a sentence, a short list, or links to the sections that follow. Lists and links inside are
     * styled for you.
     *
     * @required
     */
    children: ReactNode;
    /** The id of the summary. The heading's id is built from it. If not provided one will be generated. */
    id?: string;
    /** A ref to the summary element. */
    innerRef?: SetRef<HTMLElement>;
};

/**
 * A tinted box at the top of a page that sums up what the page says: the deadline, who qualifies, the three things to
 * do next. Someone who reads only the box should leave with the essentials.
 *
 * @example
 *     import { CardSummary } from '@ptrn/react/CardSummary';
 *
 *     <CardSummary heading="Key information">
 *         <ul>
 *             <li>Applications close on March 31.</li>
 *             <li>You need a photo ID and proof of address.</li>
 *             <li>Apply online or at any field office.</li>
 *         </ul>
 *     </CardSummary>;
 *
 * @uswds Summary box
 * @name CardSummary
 * @phase Stable
 */
export function CardSummary({
    heading,
    headingLevel = 2,
    children,
    id: propId,
    innerRef,
    ...props
}: ElementProps<CardSummaryProps, 'div'>) {
    const id = useId(propId);
    const headingId = `${id}-heading`;
    const Heading = `h${headingLevel}` as const;

    return (
        <div aria-labelledby={headingId} role="region" {...props} data-ptrn="card-summary" id={id} ref={innerRef}>
            <Heading data-heading id={headingId}>
                {heading}
            </Heading>
            <div data-body>{children}</div>
        </div>
    );
}
