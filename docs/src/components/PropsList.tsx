import { useId } from '@ptrn/react/hooks/useId';
import { ReactNode } from 'react';
import { Markup } from 'components/Markup';
import { MoreInfoLink } from 'components/MoreInfoLink';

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
 * Props, attributes, events, slots or parts, set as reference entries in one column: the name, the description with its
 * reference link as the last words, then the type, default and range, one to a line. It is a description list rather
 * than a table because an entry is read on its own, and because text wraps where table columns have to scroll. Used by
 * the React props (TypeProps) and the Web Component reference (WebComponentApi).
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
                            {entry.required && <span data-required>required</span>}
                        </dt>
                        <dd>
                            {(entry.description || entry.moreInfo) && (
                                <div data-description>
                                    <Markup>{entry.description}</Markup>{' '}
                                    <MoreInfoLink href={entry.moreInfo} name={entry.name} />
                                </div>
                            )}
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
