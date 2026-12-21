import './process-list.scss';
import { ReactNode } from 'react';
import { ElementProps } from '-/types/common';

export type ProcessListItem = {
    /** The step's heading: a short action, such as "Gather your documents". */
    heading: ReactNode;
    /** What the step involves: paragraphs, lists or links. Leave it out for a list of headings alone. */
    content?: ReactNode;
};

export type ProcessListProps = {
    /**
     * The steps, in order. Each is numbered in a circle on a line that runs down to the next.
     *
     * @required
     */
    items: ProcessListItem[];
    /**
     * The element of each step's heading. `p` gives the heading's look without a heading element, as USWDS does for a
     * list of headings with no text.
     *
     * @default 3
     */
    headingLevel?: 'p' | 2 | 3 | 4 | 5 | 6;
    /**
     * `large` sets bigger headings and lighter, larger text with more space between steps, the USWDS custom sizing
     * demo.
     *
     * @default default
     */
    size?: 'default' | 'large';
};

/**
 * A numbered list of the steps of a process, each with a heading and as much text as it needs, joined by a line. It
 * explains a process before the user starts it; it does not track progress (that is StepIndicator or
 * ProgressionStepper).
 *
 * Follows the USWDS process list (`usa-process-list`).
 *
 * @example
 *     import { ProcessList } from '@ptrn/react/ProcessList';
 *
 *     <ProcessList
 *         items={[
 *             { heading: 'Start a process', content: <p>Check that you qualify.</p> },
 *             { heading: 'Proceed to the second step', content: <p>Fill in the form.</p> },
 *             { heading: 'Complete the step-by-step process', content: <p>Send it in.</p> },
 *         ]}
 *     />;
 *
 * @uswds Process list
 * @name ProcessList
 * @phase Stable
 */
export function ProcessList({
    items,
    headingLevel = 3,
    size = 'default',
    ...props
}: ElementProps<ProcessListProps, 'ol'>) {
    const Heading = (headingLevel === 'p' ? 'p' : `h${headingLevel}`) as 'p';

    return (
        <ol {...props} data-ptrn="process-list" data-size={size}>
            {items.map(({ heading, content }, index) => (
                <li data-process-list-item key={index}>
                    <Heading data-process-list-heading>{heading}</Heading>
                    {content !== undefined && content !== null && content !== false && (
                        <div data-process-list-content>{content}</div>
                    )}
                </li>
            ))}
        </ol>
    );
}
