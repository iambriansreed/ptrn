import './list-collection.scss';
import { isValidElement, ReactNode } from 'react';
import { ElementProps, SetRef } from '-/types/common';

export type ListCollectionItem = {
    /**
     * The title of the item.
     *
     * @required
     */
    heading: string;
    /** Where the heading links to. Without it the heading is plain text. */
    href?: string;
    /** A sentence or two about the item. Hidden when the collection is condensed. */
    description?: string;
    /** The item's date, as an ISO date (`2026-09-30`). It renders in a `time` element. */
    date?: string;
    /** Short facts shown beside the date, such as the author or the source. */
    meta?: string[];
    /**
     * An icon before the first meta entry, such as a globe beside the name of another site. It's hidden from screen
     * readers, so the entry's text must say everything.
     *
     * @type PtrnIcon
     */
    metaIcon?: ReactNode;
    /** Topics, shown as tags under the item. */
    tags?: string[];
    /** Puts a "New" tag first among the topics, in the accent color. Hidden when the collection is condensed. */
    isNew?: boolean;
    /**
     * The URL of a thumbnail image to the left of the item. It keeps its own proportions. Hidden when the collection is
     * condensed or uses calendar dates.
     */
    thumbnailSrc?: string;
    /** The alternative text of the thumbnail. Leave it empty when the image only decorates. */
    thumbnailAlt?: string;
};

export type ListCollectionProps = {
    /**
     * The items of the collection, in the order they show.
     *
     * @example
     *     [
     *         {
     *             heading: 'New office hours start in January',
     *             href: '#office-hours',
     *             description: 'Field offices will open at 8am on weekdays.',
     *             date: '2026-12-02',
     *             meta: ['By Office of Public Affairs'],
     *             tags: ['Announcement'],
     *         },
     *     ];
     *
     * @type Array<ListCollectionItem>
     * @required
     */
    items: ListCollectionItem[];
    /**
     * Shows only each item's heading, date and meta, tighter together, for a sidebar or a long archive.
     *
     * @default false
     */
    condensed?: boolean;
    /**
     * How the date shows. `calendar` draws it as a month and day block beside the item, for events.
     *
     * @default text
     */
    dateStyle?: 'calendar' | 'text';
    /**
     * The heading level of each item's title. Pick the level that fits under the heading above the collection.
     *
     * @default 3
     */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /** A ref to the list element. */
    innerRef?: SetRef<HTMLElement>;
};

const NEW = 'New';
const TEXT_DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const DAY = new Intl.DateTimeFormat('en-US', { day: 'numeric', timeZone: 'UTC' });

/** The date as a Date, or null when it doesn't parse. Dates are read and shown in UTC, so they never shift a day. */
function parseDate(value?: string) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * A list of related items, such as articles, events or reports, each with a heading and the facts that help someone
 * pick one: a date, an author, a sentence, tags and an optional thumbnail. It follows the USWDS collection.
 *
 * @example
 *     import { ListCollection } from '@ptrn/react/ListCollection';
 *
 *     <ListCollection
 *         items={[
 *             {
 *                 heading: 'Shred and recycle your old tax records',
 *                 href: '#shred',
 *                 description: 'Free shredding events run through the spring at county offices.',
 *                 date: '2026-04-18',
 *                 meta: ['County Recycling Office'],
 *                 tags: ['Event'],
 *                 isNew: true,
 *             },
 *         ]}
 *     />;
 *
 * @uswds Collection
 * @name ListCollection
 * @phase Stable
 */
export function ListCollection({
    items,
    condensed = false,
    dateStyle = 'text',
    headingLevel = 3,
    innerRef,
    ...props
}: ElementProps<ListCollectionProps, 'ul'>) {
    const Heading = `h${headingLevel}` as const;

    return (
        <ul
            {...props}
            data-condensed={condensed || undefined}
            data-date-style={dateStyle}
            data-ptrn="list-collection"
            ref={innerRef}
        >
            {items.map((item, index) => {
                const date = parseDate(item.date);
                const calendar = dateStyle === 'calendar' && date;
                const thumbnail = !condensed && !calendar && item.thumbnailSrc;
                const meta: ReactNode[] = [
                    !calendar && date && (
                        <time dateTime={item.date} key="date">
                            {TEXT_DATE.format(date)}
                        </time>
                    ),
                    ...(item.meta ?? []).map((entry, i) =>
                        i === 0 && isValidElement(item.metaIcon) ? (
                            <>
                                <span aria-hidden data-meta-icon>
                                    {item.metaIcon}
                                </span>
                                {entry}
                            </>
                        ) : (
                            entry
                        ),
                    ),
                ].filter(Boolean);
                const tags = [...(item.isNew ? [NEW] : []), ...(item.tags ?? [])];

                return (
                    <li data-item key={index}>
                        {thumbnail && (
                            <img alt={item.thumbnailAlt ?? ''} data-thumbnail loading="lazy" src={item.thumbnailSrc} />
                        )}
                        {calendar && (
                            <time data-calendar dateTime={item.date}>
                                <span data-month>{MONTH.format(date)}</span>
                                <span data-day>{DAY.format(date)}</span>
                            </time>
                        )}
                        <div data-body>
                            <Heading data-heading>
                                {item.href ? <a href={item.href}>{item.heading}</a> : item.heading}
                            </Heading>
                            {!condensed && item.description && <p data-description>{item.description}</p>}
                            {meta.length > 0 && (
                                <ul aria-label="More information" data-meta>
                                    {meta.map((entry, i) => (
                                        <li key={i}>{entry}</li>
                                    ))}
                                </ul>
                            )}
                            {!condensed && tags.length > 0 && (
                                <ul aria-label="Topics" data-tags>
                                    {tags.map((tag, i) => (
                                        <li data-new={(item.isNew && i === 0) || undefined} key={i}>
                                            {tag}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
