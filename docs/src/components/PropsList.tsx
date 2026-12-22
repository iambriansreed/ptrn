import { useId } from '@ptrn/react/hooks/useId';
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

/**
 * Props, attributes, events, slots or parts, set as reference entries: the name hangs in a left column, and beside it
 * runs the description, then one line of facts (type, default, range, reference link). It is a description list rather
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
                            {entry.required && <em>required</em>}
                        </dt>
                        <dd>
                            <Markup data-description>{entry.description}</Markup>
                            <div data-facts>
                                {!!entry.type?.length && <Type members={entry.type} />}
                                {entry.default !== undefined && (
                                    <span>
                                        Default <code>{entry.default}</code>
                                    </span>
                                )}
                                {entry.minimum !== undefined && (
                                    <span>
                                        Minimum <code>{entry.minimum}</code>
                                    </span>
                                )}
                                {entry.maximum !== undefined && (
                                    <span>
                                        Maximum <code>{entry.maximum}</code>
                                    </span>
                                )}
                                <MoreInfoLink href={entry.moreInfo} name={entry.name} />
                            </div>
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
