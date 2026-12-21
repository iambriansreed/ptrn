import './card.scss';
import { ReactNode } from 'react';
import { ElementProps, SetRef, HeadingLevel } from '-/types/common';

/** The same as HeadingLevel, kept by this name for existing imports. */
export type CardHeadingLevel = HeadingLevel;

export type CardProps = {
    /**
     * The content of the card. With no heading, media or footer the card is a plain surface and the content fills it
     * edge to edge. With any of them it is the card's body, padded like the other parts.
     */
    children?: ReactNode;
    /**
     * Determines how the card border will appear.
     *
     * @default elevated
     */
    variant?: 'elevated' | 'outlined';
    /** A ref to the card's div element. */
    innerRef?: SetRef<HTMLElement>;
    /** The card's heading, rendered as a heading element at `headingLevel` in the card's header. */
    heading?: ReactNode;
    /**
     * The level of the heading element. Pick the one that fits the page's outline.
     *
     * @default 3
     */
    headingLevel?: CardHeadingLevel;
    /**
     * An image or other media. It shows above the header unless `headerFirst` is set, and beside the content in the
     * flag layout.
     */
    media?: ReactNode;
    /**
     * How the media meets the card's edge. `inset` pads it in from the edge; `exdent` runs it out over the border.
     *
     * @default flush
     */
    mediaEdge?: 'exdent' | 'flush' | 'inset';
    /**
     * Shows the header above the media. The header still comes first in the markup either way.
     *
     * @default false
     */
    headerFirst?: boolean;
    /**
     * `stacked` puts the media above the content. `flag` puts it beside the content from 640px up (tablet), and stacks
     * below that.
     *
     * @default stacked
     */
    layout?: 'flag' | 'stacked';
    /**
     * In the flag layout, puts the media on the right.
     *
     * @default false
     */
    mediaRight?: boolean;
    /** Actions or links at the foot of the card, such as a Button. */
    footer?: ReactNode;
};

/**
 * Cards are often rectangular and contain various content, such as text, images, icons, multimedia, and interactive
 * elements.
 *
 * They are similar in size and shape to playing cards and are intended to encourage users to click or tap to view more
 * details.
 *
 * With a heading, media or footer the card follows the USWDS card (`usa-card`): header, media, body and footer, the
 * media above or beside the content. With only children it stays a plain surface.
 *
 * @example
 *     import { Card } from '@ptrn/react/Card';
 *
 *     <Card
 *         variant="outlined"
 *         heading="Visit the Keys"
 *         media={<img alt="Mountains under the sun, as a flat illustration" src="/card-media.svg" />}
 *         footer={<Button label="Plan your trip" />}
 *         style={{ maxWidth: 320 }}
 *     >
 *         <p>Coral reefs, state parks and long bridges at the southern tip of the state.</p>
 *     </Card>;
 *
 * @uswds Card
 * @name Card
 * @phase Stable
 */
export function Card({
    children,
    variant = 'elevated',
    innerRef,
    heading,
    headingLevel = 3,
    media,
    mediaEdge = 'flush',
    headerFirst = false,
    layout = 'stacked',
    mediaRight = false,
    footer,
    ...props
}: ElementProps<CardProps, 'div'>) {
    const hasHeading = heading !== undefined && heading !== null && heading !== false && heading !== '';
    const structured = hasHeading || Boolean(media) || Boolean(footer);

    if (!structured) {
        return (
            <div {...props} data-ptrn="card" data-variant={variant} ref={innerRef}>
                {children}
            </div>
        );
    }

    const Heading = `h${headingLevel}` as const;

    return (
        <div
            {...props}
            data-header-first={headerFirst || undefined}
            data-layout={layout}
            data-media-right={(layout === 'flag' && mediaRight) || undefined}
            data-ptrn="card"
            data-structured
            data-variant={variant}
            ref={innerRef}
        >
            {hasHeading && (
                <div data-card-header>
                    <Heading data-card-heading>{heading}</Heading>
                </div>
            )}
            {media && (
                <div data-card-media={mediaEdge}>
                    <div data-card-img>{media}</div>
                </div>
            )}
            {children !== undefined && children !== null && children !== false && <div data-card-body>{children}</div>}
            {footer && <div data-card-footer>{footer}</div>}
        </div>
    );
}
