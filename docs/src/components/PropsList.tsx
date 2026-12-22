import { useId } from '@ptrn/react/hooks/useId';
import { ReactNode } from 'react';
import { Markup } from 'components/Markup';
import { EXTERNAL_LINK_PROPS } from 'utils/externalLink';

export type PropsListEntry = {
    name: string;
    required?: boolean;
    description?: string;
    moreInfo?: string;
    /** The members of the type: one for a plain type, one per member of a union. */
    type?: string[];
    /** Left out of the entry when undefined: most props have no default, and saying so on each one is noise. */
    default?: string;
    minimum?: number;
    maximum?: number;
};

// A union longer than this (role takes 80 values) opens on its first members, with the rest behind a disclosure.
const LONG_UNION = 14;
const SHOWN_MEMBERS = 8;

/** A break after each camel hump and hyphen, so a long name wraps between its words when its column is narrow. */
const breakable = (name: string) =>
    name.split(/(?<=[a-z])(?=[A-Z])|(?<=-)/).flatMap((part, index) => (index ? [<wbr key={index} />, part] : [part]));

/**
 * The description with its reference page, such as an MDN entry, as its last words: "The id of the element. More info."
 * Most entries have one, so its accessible name says whose it is (2.4.4).
 */
const withMoreInfo = ({ name, description = '', moreInfo }: PropsListEntry) => {
    if (!moreInfo) return description;
    const { target, rel } = EXTERNAL_LINK_PROPS;
    const label = `More info about ${name} (opens in a new tab)`;
    const link = `<a aria-label="${label}" data-more-info href="${moreInfo}" rel="${rel}" target="${target}">More info</a>.`;

    const text = description.trim();
    if (!text) return link;
    // After a list or a code block the link is a paragraph of its own, or it would join the last item.
    const lastBlock = text.split(/\n\s*\n/).pop()!;
    if (/^\s*([-*+]|\d+\.)\s|^\s*```|```$/m.test(lastBlock)) return `${text}\n\n${link}`;
    return `${text}${/[.!?:]$/.test(text) ? '' : '.'} ${link}`;
};

function Type({ members }: { members: string[] }) {
    if (members.length <= LONG_UNION) return <code>{members.join(' | ')}</code>;
    return (
        <details>
            <summary>
                <code>{members.slice(0, SHOWN_MEMBERS).join(' | ')}</code>{' '}
                <span data-more>and {members.length - SHOWN_MEMBERS} more</span>
            </summary>
            <code>{members.slice(SHOWN_MEMBERS).join(' | ')}</code>
        </details>
    );
}

/** An entry's facts as label and value, leaving out the ones it does not have. */
const facts = (entry: PropsListEntry) => {
    const values: [string, ReactNode][] = [];
    if (entry.type?.length) values.push(['Type', <Type key="type" members={entry.type} />]);
    if (entry.default !== undefined) values.push(['Default', <code key="default">{entry.default}</code>]);
    if (entry.minimum !== undefined) values.push(['Minimum', <code key="minimum">{entry.minimum}</code>]);
    if (entry.maximum !== undefined) values.push(['Maximum', <code key="maximum">{entry.maximum}</code>]);
    return values;
};

/**
 * Props, attributes, events, slots or parts, set as reference entries: the name hangs in a left column, and beside it
 * runs the description, then its facts (type, default, range), one to a line. It is a description list rather than a
 * table because an entry is read on its own, and because text wraps where table columns have to scroll. Used by the
 * React props (TypeProps) and the Web Component reference (WebComponentApi).
 */
// eslint-disable-next-line react/no-multi-comp
export function PropsList({ entries, title, ...props }: { entries: PropsListEntry[]; title?: string }) {
    const titleId = useId();

    return (
        <div data-props-list {...props}>
            {title && (
                <p data-props-title id={titleId}>
                    {title}
                </p>
            )}
            <dl aria-labelledby={title ? titleId : undefined}>
                {entries.map((entry) => (
                    <div data-entry key={entry.name}>
                        <dt>
                            <code>{breakable(entry.name)}</code>
                            {entry.required && <em>required</em>}
                        </dt>
                        <dd>
                            <Markup data-description>{withMoreInfo(entry)}</Markup>
                            {facts(entry).map(([label, value]) => (
                                <div data-fact key={label}>
                                    <span>{label}</span>
                                    {value}
                                </div>
                            ))}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
