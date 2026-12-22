import { ReactNode } from 'react';
import { Markup } from 'components/Markup';
import { MoreInfoLink } from 'components/MoreInfoLink';

export type PropListItem = {
    name: string;
    required?: boolean;
    description?: string;
    moreInfo?: string;
    /** The members of the type: one for a plain type, several for a union. */
    type?: string[];
    /** The default as it reads in code. Leave it out when there is none: the list then says nothing about it. */
    defaultValue?: string;
    minimum?: number;
    maximum?: number;
    control?: ReactNode;
    /** The control is small enough to stay beside the name on a phone, as a switch is. */
    compactControl?: boolean;
};

// The longest type shown whole: about three lines in the narrowest desktop column. A longer one opens on request.
const TYPE_LENGTH = 120;
const TYPE_PREVIEW_LENGTH = 48;

/** The start of a long type, and what its summary says is left: whole members of a union, or a cut single type. */
const preview = (type: string[]): { start: string; rest: string } => {
    let count = 0;
    while (count < type.length && type.slice(0, count + 1).join(' | ').length <= TYPE_PREVIEW_LENGTH) count += 1;
    return count > 0
        ? { start: `${type.slice(0, count).join(' | ')} | …`, rest: `${type.length - count} more` }
        : { start: `${type.join(' | ').slice(0, TYPE_PREVIEW_LENGTH)}…`, rest: 'Full type' };
};

function PropType({ type }: { type: string[] }) {
    const text = type.join(' | ');
    if (text.length <= TYPE_LENGTH) return <code>{text}</code>;

    const { start, rest } = preview(type);
    return (
        <details>
            <summary>
                <code>{start}</code> <span data-more>{rest}</span>
                <span data-less>Show less</span>
            </summary>
            <code>{text}</code>
        </details>
    );
}

/**
 * The props of a component, or the attributes, events, slots or parts of an element, as a definition list: the name,
 * what it does, then its type and default in one quiet line. It has no columns to run out of room, so it never scrolls
 * sideways. A control sits to the right of its prop, or under it where the list is narrow.
 */
// eslint-disable-next-line react/no-multi-comp
export function PropList({ items, ...props }: Record<`data-${string}`, boolean> & { items: PropListItem[] }) {
    const hasControls = items.some((item) => item.control);

    return (
        <dl data-has-controls={hasControls || undefined} data-prop-list {...props}>
            {items.map((item) => {
                const limits = [
                    item.minimum !== undefined && `Minimum ${item.minimum}`,
                    item.maximum !== undefined && `Maximum ${item.maximum}`,
                ].filter(Boolean);
                const hasFacts = !!item.type?.length || item.defaultValue !== undefined || limits.length > 0;

                return (
                    <div data-prop={item.name} key={item.name}>
                        <dt>
                            <code>{item.name}</code>
                            {item.required && <span data-required>required</span>}
                        </dt>
                        <dd data-prop-text>
                            {(item.description || item.moreInfo) && (
                                <div data-prop-description>
                                    <Markup>{item.description}</Markup>{' '}
                                    <MoreInfoLink href={item.moreInfo} name={item.name} />
                                </div>
                            )}
                            {hasFacts && (
                                <div data-prop-facts>
                                    {!!item.type?.length && <PropType type={item.type} />}
                                    {item.defaultValue !== undefined && (
                                        <span>
                                            Default <code>{item.defaultValue}</code>
                                        </span>
                                    )}
                                    {limits.map((limit) => (
                                        <span key={`${limit}`}>{limit}</span>
                                    ))}
                                </div>
                            )}
                        </dd>
                        {item.control && (
                            <dd data-compact={item.compactControl || undefined} data-prop-control>
                                {item.control}
                            </dd>
                        )}
                    </div>
                );
            })}
        </dl>
    );
}
